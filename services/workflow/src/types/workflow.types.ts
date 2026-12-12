export type RequestContext = {
  correlationId?: string;
  actorUserId: string;
  roleCodes: string[];
  ipAddress: string | null;
  userAgent: string | null;
};

export type PaginationQuery = {
  page: number;
  pageSize: number;
};

export type DefinitionListFilters = PaginationQuery & {
  entityType?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
};

export type MyTaskFilters = PaginationQuery & {
  status?: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED' | 'SENT_BACK' | 'CANCELLED';
};

export type WorkflowDefinitionCreateInput = {
  code: string;
  version?: number;
  name: string;
  description?: string;
  entityType?: string;
  triggerEvent?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  applicability?: Record<string, unknown>;
  steps: WorkflowDefinitionStepInput[];
};

export type WorkflowDefinitionStepInput = {
  stepKey: string;
  stepName: string;
  stepOrder: number;
  taskType?: 'APPROVAL' | 'REVIEW' | 'ACTION' | 'NOTIFICATION';
  approver: WorkflowApproverRuleInput;
  allowSendBack?: boolean;
  slaMinutes?: number;
  metadata?: Record<string, unknown>;
  escalation?: WorkflowEscalationRuleInput;
};

export type WorkflowApproverRuleInput = {
  strategyType: 'MANAGER' | 'HR_MANAGER' | 'FINANCE_MANAGER' | 'ROLE' | 'USER';
  roleCode?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
};

export type WorkflowEscalationRuleInput = {
  reminderAfterMinutes?: number;
  escalateAfterMinutes?: number;
  escalateToRoleCode?: string;
  escalateToUserId?: string;
  metadata?: Record<string, unknown>;
};

export type WorkflowTaskActionInput = {
  taskId: string;
  actionType: 'APPROVE' | 'REJECT' | 'SEND_BACK';
  comment?: string;
};

export type WorkflowStartInstanceInput = {
  definitionCode: string;
  definitionVersion?: number;
  entityType: string;
  entityId: string;
  initiatedByUserId: string;
  context: Record<string, unknown>;
};

export type WorkflowRuntimeContext = {
  approvers?: {
    managerUserId?: string;
    hrManagerUserId?: string;
    financeManagerUserId?: string;
  };
  orgUnitId?: string;
  [key: string]: unknown;
};

export type ResolvedApprover = {
  assigneeUserId?: string;
  assigneeRoleId?: string;
  resolutionMetadata: Record<string, unknown>;
};
