import { mockCurrentUser } from '../lib/auth/mock-auth';

export const useMockAuth = () => {
  return {
    user: mockCurrentUser,
    isAuthenticated: true,
    hasPermission: (permission: string) => mockCurrentUser.permissions.includes(permission),
  };
};
