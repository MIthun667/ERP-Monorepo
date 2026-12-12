import {
  Prisma,
  WorkflowActionType,
  WorkflowDefinitionStatus,
  WorkflowInstanceStatus,
  WorkflowTaskStatus,
  WorkflowTaskType,
} from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type {
  DefinitionListFilters,
  MyTaskFilters,
  WorkflowDefinitionCreateInput,
  WorkflowTaskActionInput,
} from '../types/workflow.types.js';

const definitionInclude = {
  steps: {
    include: {
      approvalChainRules: true,
      escalationRules: true,
    },
    orderBy: {
      stepOrder: 'asc',
    },
  },
} satisfies Prisma.WorkflowDefinitionInclude;

const instanceInclude = {
  definition: {
    include: definitionInclude,
  },
  tasks: {
    include: {
      definitionStep: true,
      assigneeUser: true,
      assigneeRole: true,
      actions: {
        orderBy: {
          actedAt: 'asc',
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  },
  taskActions: {
    orderBy: {
      actedAt: 'asc',
    },
  },
} satisfies Prisma.WorkflowInstanceInclude;

export class WorkflowRepository {
  async listDefinitions(filters: DefinitionListFilters) {
    const where: Prisma.WorkflowDefinitionWhereInput = {
      ...(filters.entityType ? { entityType: filters.entityType } : {}),
      ...(filters.status ? { status: filters.status as WorkflowDefinitionStatus } : {}),
    };

    const [total, items] = await prisma.$transaction([
      prisma.workflowDefinition.count({ where }),
      prisma.workflowDefinition.findMany({
        where,
        include: definitionInclude,
        orderBy: [{ code: 'asc' }, { version: 'desc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items };
  }

  async createDefinition(input: WorkflowDefinitionCreateInput, actorUserId: string) {
    return prisma.workflowDefinition.create({
      data: {
        code: input.code,
        version: input.version ?? 1,
        name: input.name,
        description: input.description,
        entityType: input.entityType,
        triggerEvent: input.triggerEvent,
        status: (input.status ?? 'ACTIVE') as WorkflowDefinitionStatus,
        definition: {
          applicability: input.applicability ?? {},
        },
        createdById: actorUserId,
        updatedById: actorUserId,
        steps: {
          create: input.steps.map((step) => ({
            stepKey: step.stepKey,
            stepName: step.stepName,
            stepOrder: step.stepOrder,
            approverStrategyType: step.approver.strategyType,
            isRequired: true,
            allowSendBack: step.allowSendBack ?? true,
            slaMinutes: step.slaMinutes,
            metadata: step.metadata as never,
            createdById: actorUserId,
            updatedById: actorUserId,
            approvalChainRules: {
              create: {
                strategyType: step.approver.strategyType,
                roleCode: step.approver.roleCode,
                userId: step.approver.userId,
                metadata: step.approver.metadata as never,
                createdById: actorUserId,
                updatedById: actorUserId,
              },
            },
            escalationRules: step.escalation
              ? {
                  create: {
                    reminderAfterMinutes: step.escalation.reminderAfterMinutes,
                    escalateAfterMinutes: step.escalation.escalateAfterMinutes,
                    escalateToRoleCode: step.escalation.escalateToRoleCode,
                    escalateToUserId: step.escalation.escalateToUserId,
                    metadata: step.escalation.metadata as never,
                    createdById: actorUserId,
                    updatedById: actorUserId,
                  },
                }
              : undefined,
          })),
        },
      },
      include: definitionInclude,
    });
  }

  async findInstanceById(instanceId: string) {
    return prisma.workflowInstance.findUnique({
      where: {
        id: instanceId,
      },
      include: instanceInclude,
    });
  }

  async getCurrentUserRoleIds(userId: string) {
    const now = new Date();

    const roles = await prisma.userRole.findMany({
      where: {
        userId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: {
        roleId: true,
      },
    });

    return roles.map((role) => role.roleId);
  }

  async listMyTasks(userId: string, filters: MyTaskFilters) {
    const roleIds = await this.getCurrentUserRoleIds(userId);
    const where: Prisma.WorkflowTaskWhereInput = {
      ...(filters.status ? { status: filters.status as WorkflowTaskStatus } : {}),
      OR: [
        { assigneeUserId: userId },
        ...(roleIds.length ? [{ assigneeRoleId: { in: roleIds } }] : []),
      ],
    };

    const [total, items] = await prisma.$transaction([
      prisma.workflowTask.count({ where }),
      prisma.workflowTask.findMany({
        where,
        include: {
          instance: true,
          definitionStep: true,
          assigneeRole: true,
        },
        orderBy: [{ dueAt: 'asc' }, { createdAt: 'asc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items, roleIds };
  }

  async findTaskById(taskId: string) {
    return prisma.workflowTask.findUnique({
      where: {
        id: taskId,
      },
      include: {
        instance: {
          include: {
            definition: {
              include: definitionInclude,
            },
            tasks: {
              include: {
                actions: true,
              },
            },
          },
        },
        definitionStep: {
          include: {
            approvalChainRules: true,
            escalationRules: true,
          },
        },
        actions: {
          orderBy: {
            actedAt: 'asc',
          },
        },
      },
    });
  }

  async findDefinitionByCode(code: string, version?: number) {
    return prisma.workflowDefinition.findFirst({
      where: {
        code,
        ...(version ? { version } : {}),
      },
      include: definitionInclude,
      orderBy: version ? undefined : { version: 'desc' },
    });
  }

  async findRoleByCode(roleCode: string) {
    return prisma.role.findFirst({
      where: {
        code: roleCode,
        deletedAt: null,
      },
    });
  }

  async findUserById(userId: string) {
    return prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });
  }

  async findFirstActiveUserByRoleCode(roleCode: string) {
    return prisma.userRole.findFirst({
      where: {
        role: {
          code: roleCode,
          deletedAt: null,
        },
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      include: {
        user: true,
        role: true,
      },
      orderBy: {
        assignedAt: 'asc',
      },
    });
  }

  async createInstanceWithFirstTask(params: {
    definitionId: string;
    entityType: string;
    entityId: string;
    initiatedByUserId: string;
    context: Record<string, unknown>;
    firstTask: {
      stepId: string;
      stepKey: string;
      taskName: string;
      assigneeUserId?: string;
      assigneeRoleId?: string;
      dueAt?: Date;
      metadata?: Record<string, unknown>;
    };
  }) {
    return prisma.workflowInstance.create({
      data: {
        definitionId: params.definitionId,
        entityType: params.entityType,
        entityId: params.entityId,
        status: WorkflowInstanceStatus.IN_PROGRESS,
        initiatedByUserId: params.initiatedByUserId,
        currentStepKey: params.firstTask.stepKey,
        context: params.context as never,
        startedAt: new Date(),
        createdById: params.initiatedByUserId,
        updatedById: params.initiatedByUserId,
        tasks: {
          create: {
            definitionStepId: params.firstTask.stepId,
            taskKey: params.firstTask.stepKey,
            taskName: params.firstTask.taskName,
            taskType: WorkflowTaskType.APPROVAL,
            status: WorkflowTaskStatus.PENDING,
            assigneeUserId: params.firstTask.assigneeUserId,
            assigneeRoleId: params.firstTask.assigneeRoleId,
            dueAt: params.firstTask.dueAt,
            metadata: params.firstTask.metadata as never,
            createdById: params.initiatedByUserId,
            updatedById: params.initiatedByUserId,
          },
        },
      },
      include: instanceInclude,
    });
  }

  async applyTaskAction(params: {
    taskId: string;
    actorUserId: string;
    comment?: string;
    actionType: WorkflowTaskActionInput['actionType'];
    nextTask?: {
      definitionStepId: string;
      taskKey: string;
      taskName: string;
      assigneeUserId?: string;
      assigneeRoleId?: string;
      dueAt?: Date;
      metadata?: Record<string, unknown>;
    };
    nextInstanceStatus: WorkflowInstanceStatus;
    nextCurrentStepKey?: string | null;
  }) {
    const actedAt = new Date();

    return prisma.$transaction(async (transaction) => {
      const currentTask = await transaction.workflowTask.findUnique({
        where: { id: params.taskId },
      });

      if (!currentTask) {
        return null;
      }

      const taskStatusMap: Record<WorkflowTaskActionInput['actionType'], WorkflowTaskStatus> = {
        APPROVE: WorkflowTaskStatus.APPROVED,
        REJECT: WorkflowTaskStatus.REJECTED,
        SEND_BACK: WorkflowTaskStatus.SENT_BACK,
      };

      const updatedTask = await transaction.workflowTask.update({
        where: { id: params.taskId },
        data: {
          status: taskStatusMap[params.actionType],
          completedAt: actedAt,
          completedByUserId: params.actorUserId,
          decisionCode: params.actionType,
          updatedById: params.actorUserId,
        },
      });

      const action = await transaction.workflowTaskAction.create({
        data: {
          taskId: params.taskId,
          instanceId: currentTask.instanceId,
          actionType: params.actionType as WorkflowActionType,
          actedByUserId: params.actorUserId,
          comment: params.comment,
          actedAt,
        },
      });

      const instance = await transaction.workflowInstance.update({
        where: { id: currentTask.instanceId },
        data: {
          status: params.nextInstanceStatus,
          currentStepKey: params.nextCurrentStepKey ?? null,
          completedAt:
            params.nextInstanceStatus === WorkflowInstanceStatus.APPROVED ||
            params.nextInstanceStatus === WorkflowInstanceStatus.REJECTED ||
            params.nextInstanceStatus === WorkflowInstanceStatus.SENT_BACK
              ? actedAt
              : undefined,
          updatedById: params.actorUserId,
        },
      });

      const nextTask = params.nextTask
        ? await transaction.workflowTask.create({
            data: {
              instanceId: currentTask.instanceId,
              definitionStepId: params.nextTask.definitionStepId,
              taskKey: params.nextTask.taskKey,
              taskName: params.nextTask.taskName,
              taskType: WorkflowTaskType.APPROVAL,
              status: WorkflowTaskStatus.PENDING,
              assigneeUserId: params.nextTask.assigneeUserId,
              assigneeRoleId: params.nextTask.assigneeRoleId,
              dueAt: params.nextTask.dueAt,
              metadata: params.nextTask.metadata as never,
              createdById: params.actorUserId,
              updatedById: params.actorUserId,
            },
          })
        : null;

      return {
        updatedTask,
        action,
        instance,
        nextTask,
      };
    });
  }
}
