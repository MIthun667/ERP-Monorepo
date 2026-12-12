import { WorkflowInstanceStatus } from '@prisma/client';

import { ApproverResolverService } from './approver-resolver.service.js';
import type { WorkflowRuntimeContext } from '../types/workflow.types.js';

type DefinitionStepShape = {
  id: string;
  stepKey: string;
  stepName: string;
  stepOrder: number;
  slaMinutes: number | null;
  metadata: unknown;
  approvalChainRules: Array<{
    strategyType: 'MANAGER' | 'HR_MANAGER' | 'FINANCE_MANAGER' | 'ROLE' | 'USER';
    roleCode: string | null;
    userId: string | null;
    metadata: unknown;
  }>;
};

export class TaskProgressionService {
  constructor(private readonly approverResolverService: ApproverResolverService) {}

  async buildNextTask(
    nextStep: DefinitionStepShape | undefined,
    runtimeContext: WorkflowRuntimeContext,
  ) {
    if (!nextStep) {
      return null;
    }

    const rule = nextStep.approvalChainRules[0];

    if (!rule) {
      throw new Error(`No approval chain rule found for step ${nextStep.stepKey}`);
    }

    const resolvedApprover = await this.approverResolverService.resolve(rule, runtimeContext);

    return {
      definitionStepId: nextStep.id,
      taskKey: nextStep.stepKey,
      taskName: nextStep.stepName,
      assigneeUserId: resolvedApprover.assigneeUserId,
      assigneeRoleId: resolvedApprover.assigneeRoleId,
      dueAt:
        nextStep.slaMinutes && nextStep.slaMinutes > 0
          ? new Date(Date.now() + nextStep.slaMinutes * 60_000)
          : undefined,
      metadata: {
        ...(typeof nextStep.metadata === 'object' && nextStep.metadata ? (nextStep.metadata as object) : {}),
        approverResolution: resolvedApprover.resolutionMetadata,
      },
    };
  }

  getNextInstanceStatus(actionType: 'APPROVE' | 'REJECT' | 'SEND_BACK', hasNextTask: boolean) {
    if (actionType === 'REJECT') {
      return WorkflowInstanceStatus.REJECTED;
    }

    if (actionType === 'SEND_BACK') {
      return WorkflowInstanceStatus.SENT_BACK;
    }

    return hasNextTask ? WorkflowInstanceStatus.IN_PROGRESS : WorkflowInstanceStatus.APPROVED;
  }
}
