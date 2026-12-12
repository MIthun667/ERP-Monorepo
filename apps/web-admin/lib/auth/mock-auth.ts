import { AUTH_PERMISSIONS, rolePermissionMatrix } from './permissions';

export type MockRole = 'ADMIN' | 'HR_MANAGER' | 'FINANCE_MANAGER' | 'SUPPORT_LEAD' | 'EMPLOYEE';

export type MockUser = {
  id: string;
  displayName: string;
  email: string;
  role: MockRole;
  roleLabel: string;
  permissions: string[];
  initials: string;
};

const activeRole: MockRole = 'ADMIN';

export const mockCurrentUser: MockUser = {
  id: 'usr-admin-001',
  displayName: 'Mithon Hossain',
  email: 'mithon.hossain@erp.local',
  role: activeRole,
  roleLabel: activeRole.replace('_', ' '),
  permissions: rolePermissionMatrix[activeRole],
  initials: 'MH',
};

export const mockNotifications = [
  {
    id: 'notification-1',
    title: 'Approval queue updated',
    description: 'Two workflow tasks were escalated to operations control.',
    time: '5m',
  },
  {
    id: 'notification-2',
    title: 'Finance review threshold reached',
    description: 'High-value invoice approvals now require second review.',
    time: '22m',
  },
  {
    id: 'notification-3',
    title: 'Support queue alert',
    description: 'Urgent ticket volume exceeded the morning baseline.',
    time: '46m',
  },
];

export const hasPermission = (permission: string): boolean => {
  return mockCurrentUser.permissions.includes(permission);
};

export { AUTH_PERMISSIONS };
