export const AUTH_PERMISSIONS = {
  usersCreate: 'auth.users.create',
  usersAssignRole: 'auth.users.assign-role',
} as const;

export const AUTH_ROLES = {
  admin: 'ADMIN',
  hrManager: 'HR_MANAGER',
  financeManager: 'FINANCE_MANAGER',
  supportLead: 'SUPPORT_LEAD',
  employee: 'EMPLOYEE',
} as const;
