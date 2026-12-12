import type {
  AssignmentRecord,
  AttendanceRecord,
  EmployeeDetail,
  EmployeeRecord,
  LeaveBalanceRecord,
  LeaveRequestRecord,
  LeaveTypeRecord,
  OrgNode,
  PerformanceReviewRecord,
  PositionRecord,
} from '../../types/hr';

export const orgNodes: OrgNode[] = [
  {
    id: 'org-1',
    name: 'Corporate',
    type: 'COMPANY',
    headcount: 184,
    children: [
      {
        id: 'org-hr',
        name: 'People Operations',
        type: 'DEPARTMENT',
        managerName: 'Nadia Karim',
        headcount: 22,
      },
      {
        id: 'org-fin',
        name: 'Finance',
        type: 'DEPARTMENT',
        managerName: 'Tariq Mahmud',
        headcount: 18,
      },
      {
        id: 'org-support',
        name: 'Support Operations',
        type: 'DEPARTMENT',
        managerName: 'Lamia Sultana',
        headcount: 44,
      },
    ],
  },
];

export const positionsSeed: PositionRecord[] = [
  {
    id: 'pos-1',
    code: 'HR-MGR',
    title: 'HR Manager',
    orgUnitId: 'org-hr',
    orgUnitName: 'People Operations',
    locationName: 'Dhaka HQ',
    headcount: 1,
    status: 'ACTIVE',
  },
  {
    id: 'pos-2',
    code: 'HR-GEN',
    title: 'HR Generalist',
    orgUnitId: 'org-hr',
    orgUnitName: 'People Operations',
    locationName: 'Dhaka HQ',
    headcount: 4,
    status: 'ACTIVE',
  },
  {
    id: 'pos-3',
    code: 'SOP-LEAD',
    title: 'Support Operations Lead',
    orgUnitId: 'org-support',
    orgUnitName: 'Support Operations',
    locationName: 'Dhaka HQ',
    headcount: 2,
    status: 'ACTIVE',
  },
];

export const assignmentsSeed: AssignmentRecord[] = [
  {
    id: 'asg-1',
    employeeId: 'emp-1',
    employeeName: 'Nadia Karim',
    orgUnitId: 'org-hr',
    orgUnitName: 'People Operations',
    positionId: 'pos-1',
    positionTitle: 'HR Manager',
    status: 'ACTIVE',
    isPrimary: true,
    effectiveFrom: '2025-01-01',
    locationName: 'Dhaka HQ',
  },
  {
    id: 'asg-2',
    employeeId: 'emp-2',
    employeeName: 'Sara Ahmed',
    orgUnitId: 'org-hr',
    orgUnitName: 'People Operations',
    positionId: 'pos-2',
    positionTitle: 'HR Generalist',
    managerName: 'Nadia Karim',
    status: 'ACTIVE',
    isPrimary: true,
    effectiveFrom: '2025-05-01',
    locationName: 'Dhaka HQ',
  },
  {
    id: 'asg-3',
    employeeId: 'emp-3',
    employeeName: 'Daniel Rahman',
    orgUnitId: 'org-support',
    orgUnitName: 'Support Operations',
    positionId: 'pos-3',
    positionTitle: 'Support Operations Lead',
    managerName: 'Lamia Sultana',
    status: 'ACTIVE',
    isPrimary: true,
    effectiveFrom: '2025-03-15',
    locationName: 'Dhaka HQ',
  },
];

export const employeesSeed: EmployeeRecord[] = [
  {
    id: 'emp-1',
    employeeNumber: 'E-1001',
    firstName: 'Nadia',
    lastName: 'Karim',
    workEmail: 'nadia.karim@erp.local',
    phoneNumber: '+8801700000001',
    employmentStatus: 'ACTIVE',
    employmentType: 'FULL_TIME',
    hireDate: '2021-02-01',
    orgUnitName: 'People Operations',
    positionTitle: 'HR Manager',
  },
  {
    id: 'emp-2',
    employeeNumber: 'E-1002',
    firstName: 'Sara',
    lastName: 'Ahmed',
    workEmail: 'sara.ahmed@erp.local',
    phoneNumber: '+8801700000002',
    employmentStatus: 'ACTIVE',
    employmentType: 'FULL_TIME',
    hireDate: '2023-07-11',
    orgUnitName: 'People Operations',
    positionTitle: 'HR Generalist',
    managerName: 'Nadia Karim',
  },
  {
    id: 'emp-3',
    employeeNumber: 'E-1003',
    firstName: 'Daniel',
    lastName: 'Rahman',
    workEmail: 'daniel.rahman@erp.local',
    phoneNumber: '+8801700000003',
    employmentStatus: 'ACTIVE',
    employmentType: 'FULL_TIME',
    hireDate: '2022-10-03',
    orgUnitName: 'Support Operations',
    positionTitle: 'Support Operations Lead',
    managerName: 'Lamia Sultana',
  },
];

export const employeeDetailsSeed: EmployeeDetail[] = employeesSeed.map((employee) => {
  const assignments = assignmentsSeed.filter((assignment) => assignment.employeeId === employee.id);

  return {
    ...employee,
    currentAssignment: assignments.find((assignment) => assignment.status === 'ACTIVE'),
    assignments,
  };
});

export const attendanceSeed: AttendanceRecord[] = [
  {
    id: 'att-1',
    employeeId: 'emp-1',
    employeeName: 'Nadia Karim',
    checkInAt: '2026-03-09T08:58:00.000Z',
    checkOutAt: '2026-03-09T17:40:00.000Z',
    status: 'CLOSED',
    locationName: 'Dhaka HQ',
  },
  {
    id: 'att-2',
    employeeId: 'emp-2',
    employeeName: 'Sara Ahmed',
    checkInAt: '2026-03-09T09:07:00.000Z',
    status: 'OPEN',
    locationName: 'Dhaka HQ',
  },
];

export const leaveTypesSeed: LeaveTypeRecord[] = [
  { id: 'leave-annual', code: 'ANNUAL', name: 'Annual Leave', unit: 'DAY' },
  { id: 'leave-sick', code: 'SICK', name: 'Sick Leave', unit: 'DAY' },
];

export const leaveBalancesSeed: LeaveBalanceRecord[] = [
  {
    employeeId: 'emp-1',
    leaveTypeId: 'leave-annual',
    leaveTypeName: 'Annual Leave',
    closingBalance: '10.00',
  },
  {
    employeeId: 'emp-2',
    leaveTypeId: 'leave-annual',
    leaveTypeName: 'Annual Leave',
    closingBalance: '7.50',
  },
];

export const leaveRequestsSeed: LeaveRequestRecord[] = [
  {
    id: 'leave-request-1',
    employeeId: 'emp-2',
    employeeName: 'Sara Ahmed',
    leaveTypeId: 'leave-annual',
    leaveTypeName: 'Annual Leave',
    startDate: '2026-03-19',
    endDate: '2026-03-20',
    totalUnits: '2.00',
    status: 'PENDING',
    reason: 'Family travel',
  },
  {
    id: 'leave-request-2',
    employeeId: 'emp-3',
    employeeName: 'Daniel Rahman',
    leaveTypeId: 'leave-sick',
    leaveTypeName: 'Sick Leave',
    startDate: '2026-03-07',
    endDate: '2026-03-07',
    totalUnits: '1.00',
    status: 'APPROVED',
    approverName: 'Lamia Sultana',
  },
];

export const performanceReviewsSeed: PerformanceReviewRecord[] = [
  {
    id: 'pr-1',
    employeeId: 'emp-1',
    employeeName: 'Nadia Karim',
    reviewCycle: '2026 Mid-Year',
    status: 'NOT_CONFIGURED',
    dueDate: null,
    reviewerName: null,
    summary: 'Review storage will attach once the dedicated persistence model is introduced.',
  },
  {
    id: 'pr-2',
    employeeId: 'emp-2',
    employeeName: 'Sara Ahmed',
    reviewCycle: '2026 Mid-Year',
    status: 'NOT_CONFIGURED',
    dueDate: null,
    reviewerName: 'Nadia Karim',
    summary: 'UI and repository shape are ready; persistence is intentionally deferred.',
  },
];
