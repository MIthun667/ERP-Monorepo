export const WORKFLOW_BASE_PATH = '/api/v1/wf';

export const WORKFLOW_EVENT_TYPES = {
  definitionCreated: 'WF.DEFINITION_CREATED',
  instanceStarted: 'WF.INSTANCE_STARTED',
  taskCreated: 'WF.TASK_CREATED',
  taskApproved: 'WF.TASK_APPROVED',
  taskRejected: 'WF.TASK_REJECTED',
  taskSentBack: 'WF.TASK_SENT_BACK',
  instanceApproved: 'WF.INSTANCE_APPROVED',
  instanceRejected: 'WF.INSTANCE_REJECTED',
  instanceSentBack: 'WF.INSTANCE_SENT_BACK',
} as const;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const WORKFLOW_ROLE_CODES = {
  hrManager: 'HR_MANAGER',
  financeManager: 'FINANCE_MANAGER',
} as const;
