import { AuditAction, Prisma, WorkflowDefinitionStatus } from '@prisma/client';

import { WORKFLOW_EVENT_TYPES } from '../constants/workflow.constants.js';
import { WorkflowRepository } from '../repositories/workflow.repository.js';
import type {
  DefinitionListFilters,
  MyTaskFilters,
  RequestContext,
  WorkflowDefinitionCreateInput,
  WorkflowRuntimeContext,
  WorkflowStartInstanceInput,
  WorkflowTaskActionInput,
} from '../types/workflow.types.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/error.util.js';
import { ApproverResolverService } from './approver-resolver.service.js';
import { TaskProgressionService } from './task-progression.service.js';
import { WorkflowAuditEventService } from './workflow-audit-event.service.js';

export class WorkflowService {
  constructor(
    private readonly workflowRepository: WorkflowRepository,
    private readonly taskProgressionService: TaskProgressionService,
    private readonly workflowAuditEventService: WorkflowAuditEventService,
    private readonly approverResolverService: ApproverResolverService,
  ) {}

  async createDefinition(input: WorkflowDefinitionCreateInput, context: RequestContext) {
    if (!input.steps.length) {
      throw new ValidationError('Workflow definition requires at least one step');
    }

    const sortedStepOrders = [...input.steps].map((step) => step.stepOrder).sort((a, b) => a - b);

    sortedStepOrders.forEach((stepOrder, index) => {
      if (stepOrder !== index + 1) {
        throw new ValidationError('Workflow definition steps must use sequential stepOrder values');
      }
    });

    try {
      const definition = await this.workflowRepository.createDefinition(input, context.actorUserId);

      await this.workflowAuditEventService.record({
        auditAction: AuditAction.CREATE,
        eventType: WORKFLOW_EVENT_TYPES.definitionCreated,
        entityType: 'workflow_definition',
        entityId: definition.id,
        note: 'Workflow definition created',
        context,
        afterState: definition,
        payload: {
          workflowDefinitionId: definition.id,
          code: definition.code,
          entityType: definition.entityType,
        },
      });

      return definition;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Workflow definition code/version already exists');
      }

      throw error;
    }
  }

  async listDefinitions(filters: DefinitionListFilters) {
    return this.workflowRepository.listDefinitions(filters);
  }

  async getInstanceById(instanceId: string) {
    const instance = await this.workflowRepository.findInstanceById(instanceId);

    if (!instance) {
      throw new NotFoundError('Workflow instance not found');
    }

    return instance;
  }

  async listMyTasks(filters: MyTaskFilters, context: RequestContext) {
    return this.workflowRepository.listMyTasks(context.actorUserId, filters);
  }

  async actOnTask(input: WorkflowTaskActionInput, context: RequestContext) {
    const task = await this.workflowRepository.findTaskById(input.taskId);

    if (!task) {
      throw new NotFoundError('Workflow task not found');
    }

    if (!['PENDING', 'IN_PROGRESS'].includes(task.status)) {
      throw new ConflictError('Workflow task is no longer actionable');
    }

    if (task.instance.currentStepKey && task.taskKey !== task.instance.currentStepKey) {
      throw new ConflictError('Only the current actionable workflow task can be acted on');
    }

    if (task.actions.length > 0) {
      throw new ConflictError('Workflow task already has an action history entry');
    }

    const currentUserRoleIds = await this.workflowRepository.getCurrentUserRoleIds(context.actorUserId);
    const isAuthorized =
      task.assigneeUserId === context.actorUserId ||
      (task.assigneeRoleId ? currentUserRoleIds.includes(task.assigneeRoleId) : false);

    if (!isAuthorized) {
      throw new ForbiddenError('Current user cannot act on this task');
    }

    const orderedSteps = task.instance.definition.steps;
    const currentStep = orderedSteps.find((step) => step.id === task.definitionStepId);
    const nextStep = currentStep
      ? orderedSteps.find((step) => step.stepOrder === currentStep.stepOrder + 1)
      : undefined;

    if (input.actionType === 'SEND_BACK' && currentStep && !currentStep.allowSendBack) {
      throw new ValidationError('This task does not allow send back');
    }

    const runtimeContext = (task.instance.context ?? {}) as WorkflowRuntimeContext;
    const nextTask =
      input.actionType === 'APPROVE'
        ? await this.taskProgressionService.buildNextTask(nextStep, runtimeContext)
        : null;

    const nextInstanceStatus = this.taskProgressionService.getNextInstanceStatus(
      input.actionType,
      Boolean(nextTask),
    );

    const result = await this.workflowRepository.applyTaskAction({
      taskId: input.taskId,
      actorUserId: context.actorUserId,
      comment: input.comment,
      actionType: input.actionType,
      nextTask: nextTask ?? undefined,
      nextInstanceStatus,
      nextCurrentStepKey: nextTask?.taskKey ?? null,
    });

    if (!result) {
      throw new NotFoundError('Workflow task not found');
    }

    const taskEventType =
      input.actionType === 'APPROVE'
        ? WORKFLOW_EVENT_TYPES.taskApproved
        : input.actionType === 'REJECT'
          ? WORKFLOW_EVENT_TYPES.taskRejected
          : WORKFLOW_EVENT_TYPES.taskSentBack;

    await this.workflowAuditEventService.record({
      auditAction:
        input.actionType === 'APPROVE'
          ? AuditAction.APPROVE
          : input.actionType === 'REJECT'
            ? AuditAction.REJECT
            : AuditAction.UPDATE,
      eventType: taskEventType,
      entityType: 'workflow_task',
      entityId: result.updatedTask.id,
      note: `Workflow task ${input.actionType.toLowerCase()} recorded`,
      context,
      beforeState: task,
      afterState: result.updatedTask,
      payload: {
        workflowTaskId: result.updatedTask.id,
        workflowInstanceId: result.instance.id,
        actionType: input.actionType,
      },
    });

    if (result.nextTask) {
      await this.workflowAuditEventService.record({
        auditAction: AuditAction.CREATE,
        eventType: WORKFLOW_EVENT_TYPES.taskCreated,
        entityType: 'workflow_task',
        entityId: result.nextTask.id,
        note: 'Next workflow task created',
        context,
        afterState: result.nextTask,
        payload: {
          workflowTaskId: result.nextTask.id,
          workflowInstanceId: result.instance.id,
        },
      });
    }

    if (['APPROVED', 'REJECTED', 'SENT_BACK'].includes(result.instance.status)) {
      const instanceEventType =
        result.instance.status === 'APPROVED'
          ? WORKFLOW_EVENT_TYPES.instanceApproved
          : result.instance.status === 'REJECTED'
            ? WORKFLOW_EVENT_TYPES.instanceRejected
            : WORKFLOW_EVENT_TYPES.instanceSentBack;

      await this.workflowAuditEventService.record({
        auditAction: AuditAction.STATUS_CHANGE,
        eventType: instanceEventType,
        entityType: 'workflow_instance',
        entityId: result.instance.id,
        note: `Workflow instance transitioned to ${result.instance.status.toLowerCase()}`,
        context,
        beforeState: {
          status: task.instance.status,
          currentStepKey: task.instance.currentStepKey,
        },
        afterState: result.instance,
        payload: {
          workflowInstanceId: result.instance.id,
          status: result.instance.status,
        },
      });
    }

    return result;
  }

  async startInstance(input: WorkflowStartInstanceInput, context: RequestContext) {
    const definition = await this.workflowRepository.findDefinitionByCode(
      input.definitionCode,
      input.definitionVersion,
    );

    if (!definition) {
      throw new NotFoundError('Workflow definition not found');
    }

    if (definition.status !== WorkflowDefinitionStatus.ACTIVE) {
      throw new ValidationError('Workflow definition is not active');
    }

    const firstStep = definition.steps[0];

    if (!firstStep) {
      throw new ValidationError('Workflow definition has no executable steps');
    }

    const firstRule = firstStep.approvalChainRules[0];

    if (!firstRule) {
      throw new ValidationError('Workflow definition first step has no approval rule');
    }

    const runtimeContext = input.context as WorkflowRuntimeContext;
    const resolvedApprover = await this.approverResolverService.resolve(firstRule, runtimeContext);

    const instance = await this.workflowRepository.createInstanceWithFirstTask({
      definitionId: definition.id,
      entityType: input.entityType,
      entityId: input.entityId,
      initiatedByUserId: input.initiatedByUserId,
      context: input.context,
      firstTask: {
        stepId: firstStep.id,
        stepKey: firstStep.stepKey,
        taskName: firstStep.stepName,
        assigneeUserId: resolvedApprover.assigneeUserId,
        assigneeRoleId: resolvedApprover.assigneeRoleId,
        dueAt: firstStep.slaMinutes ? new Date(Date.now() + firstStep.slaMinutes * 60_000) : undefined,
        metadata: {
          approverResolution: resolvedApprover.resolutionMetadata,
        },
      },
    });

    await this.workflowAuditEventService.record({
      auditAction: AuditAction.CREATE,
      eventType: WORKFLOW_EVENT_TYPES.instanceStarted,
      entityType: 'workflow_instance',
      entityId: instance.id,
      note: 'Workflow instance started',
      context,
      afterState: instance,
      payload: {
        workflowInstanceId: instance.id,
        entityType: instance.entityType,
        entityId: instance.entityId,
      },
    });

    const firstTask = instance.tasks[0];

    if (firstTask) {
      await this.workflowAuditEventService.record({
        auditAction: AuditAction.CREATE,
        eventType: WORKFLOW_EVENT_TYPES.taskCreated,
        entityType: 'workflow_task',
        entityId: firstTask.id,
        note: 'Initial workflow task created',
        context,
        afterState: firstTask,
        payload: {
          workflowTaskId: firstTask.id,
          workflowInstanceId: instance.id,
        },
      });
    }

    return instance;
  }
}
