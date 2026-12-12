import { WORKFLOW_ROLE_CODES } from '../constants/workflow.constants.js';
import { WorkflowRepository } from '../repositories/workflow.repository.js';
import type { ResolvedApprover, WorkflowRuntimeContext } from '../types/workflow.types.js';
import { NotFoundError, ValidationError } from '../utils/error.util.js';

type RuleShape = {
  strategyType: 'MANAGER' | 'HR_MANAGER' | 'FINANCE_MANAGER' | 'ROLE' | 'USER';
  roleCode: string | null;
  userId: string | null;
  metadata: unknown;
};

export class ApproverResolverService {
  constructor(private readonly workflowRepository: WorkflowRepository) {}

  async resolve(rule: RuleShape, context: WorkflowRuntimeContext): Promise<ResolvedApprover> {
    switch (rule.strategyType) {
      case 'USER': {
        const userId = rule.userId ?? context.approvers?.managerUserId;

        if (!userId) {
          throw new ValidationError('USER approver strategy requires userId');
        }

        const user = await this.workflowRepository.findUserById(userId);

        if (!user) {
          throw new NotFoundError('Explicit approver user not found');
        }

        return {
          assigneeUserId: user.id,
          resolutionMetadata: {
            strategyType: rule.strategyType,
            resolvedBy: 'userId',
          },
        };
      }
      case 'MANAGER': {
        const managerUserId =
          context.approvers?.managerUserId ??
          ((context.managerUserId as string | undefined) || undefined);

        if (!managerUserId) {
          throw new ValidationError('MANAGER approver strategy could not resolve a manager user');
        }

        return {
          assigneeUserId: managerUserId,
          resolutionMetadata: {
            strategyType: rule.strategyType,
            resolvedBy: 'context.managerUserId',
          },
        };
      }
      case 'ROLE': {
        if (!rule.roleCode) {
          throw new ValidationError('ROLE approver strategy requires roleCode');
        }

        const role = await this.workflowRepository.findRoleByCode(rule.roleCode);

        if (!role) {
          throw new NotFoundError('Role approver not found');
        }

        return {
          assigneeRoleId: role.id,
          resolutionMetadata: {
            strategyType: rule.strategyType,
            roleCode: rule.roleCode,
          },
        };
      }
      case 'HR_MANAGER': {
        const explicitUserId = context.approvers?.hrManagerUserId;

        if (explicitUserId) {
          return {
            assigneeUserId: explicitUserId,
            resolutionMetadata: {
              strategyType: rule.strategyType,
              resolvedBy: 'context.hrManagerUserId',
            },
          };
        }

        const role = await this.workflowRepository.findRoleByCode(WORKFLOW_ROLE_CODES.hrManager);

        if (!role) {
          throw new NotFoundError('HR manager role not found');
        }

        return {
          assigneeRoleId: role.id,
          resolutionMetadata: {
            strategyType: rule.strategyType,
            roleCode: WORKFLOW_ROLE_CODES.hrManager,
          },
        };
      }
      case 'FINANCE_MANAGER': {
        const explicitUserId = context.approvers?.financeManagerUserId;

        if (explicitUserId) {
          return {
            assigneeUserId: explicitUserId,
            resolutionMetadata: {
              strategyType: rule.strategyType,
              resolvedBy: 'context.financeManagerUserId',
            },
          };
        }

        const role = await this.workflowRepository.findRoleByCode(WORKFLOW_ROLE_CODES.financeManager);

        if (!role) {
          throw new NotFoundError('Finance manager role not found');
        }

        return {
          assigneeRoleId: role.id,
          resolutionMetadata: {
            strategyType: rule.strategyType,
            roleCode: WORKFLOW_ROLE_CODES.financeManager,
          },
        };
      }
      default:
        throw new ValidationError('Unsupported approver strategy');
    }
  }
}
