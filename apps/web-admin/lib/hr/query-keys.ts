export const hrQueryKeys = {
  employees: ['hr', 'employees'] as const,
  employee: (id: string) => ['hr', 'employees', id] as const,
  positions: ['hr', 'positions'] as const,
  assignments: ['hr', 'assignments'] as const,
  attendance: ['hr', 'attendance'] as const,
  leaveRequests: ['hr', 'leave-requests'] as const,
  leaveTypes: ['hr', 'leave-types'] as const,
  leaveBalances: ['hr', 'leave-balances'] as const,
  orgHierarchy: ['hr', 'org-hierarchy'] as const,
  performanceReviews: ['hr', 'performance-reviews'] as const,
};
