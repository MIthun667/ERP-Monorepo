export const NAV_PERMISSIONS = {
  overviewRead: 'shell.overview.read',
  hrRead: 'hr.workspace.read',
  financeRead: 'finance.workspace.read',
  supportRead: 'support.workspace.read',
  workflowRead: 'workflow.workspace.read',
  aiRead: 'ai.workspace.read',
  settingsRead: 'settings.workspace.read',
} as const;

export const AUTH_PERMISSIONS = {
  usersRead: 'auth.users.read',
  usersManage: 'auth.users.manage',
} as const;

export const rolePermissionMatrix = {
  ADMIN: [
    NAV_PERMISSIONS.overviewRead,
    NAV_PERMISSIONS.hrRead,
    NAV_PERMISSIONS.financeRead,
    NAV_PERMISSIONS.supportRead,
    NAV_PERMISSIONS.workflowRead,
    NAV_PERMISSIONS.aiRead,
    NAV_PERMISSIONS.settingsRead,
    AUTH_PERMISSIONS.usersRead,
    AUTH_PERMISSIONS.usersManage,
  ],
  HR_MANAGER: [NAV_PERMISSIONS.overviewRead, NAV_PERMISSIONS.hrRead, NAV_PERMISSIONS.workflowRead],
  FINANCE_MANAGER: [
    NAV_PERMISSIONS.overviewRead,
    NAV_PERMISSIONS.financeRead,
    NAV_PERMISSIONS.workflowRead,
  ],
  SUPPORT_LEAD: [
    NAV_PERMISSIONS.overviewRead,
    NAV_PERMISSIONS.supportRead,
    NAV_PERMISSIONS.aiRead,
    NAV_PERMISSIONS.workflowRead,
  ],
  EMPLOYEE: [NAV_PERMISSIONS.overviewRead],
} as const;
