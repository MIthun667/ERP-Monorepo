export type EmployeeStatus = 'DRAFT' | 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'TERMINATED';
export type PositionStatus = 'ACTIVE' | 'INACTIVE';
export type LeaveRequestStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export type EmployeeRecord = {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  workEmail?: string;
  personalEmail?: string;
  phoneNumber?: string;
  employmentStatus: EmployeeStatus;
  employmentType: string;
  hireDate?: string;
  orgUnitName?: string;
  positionTitle?: string;
  managerName?: string;
};

export type EmployeeDetail = EmployeeRecord & {
  currentAssignment?: AssignmentRecord;
  assignments: AssignmentRecord[];
};

export type PositionRecord = {
  id: string;
  code: string;
  title: string;
  orgUnitId: string;
  orgUnitName: string;
  locationName?: string;
  headcount: number;
  status: PositionStatus;
};

export type AssignmentRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  orgUnitName: string;
  positionId: string;
  positionTitle: string;
  managerName?: string;
  locationName?: string;
  status: 'PLANNED' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
  isPrimary: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  note?: string;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  checkInAt: string;
  checkOutAt?: string;
  status: 'PRESENT' | 'OPEN' | 'CLOSED';
  locationName?: string;
  note?: string;
};

export type AttendanceOverview = {
  openSessions: AttendanceRecord[];
  recentLogs: AttendanceRecord[];
};

export type LeaveTypeRecord = {
  id: string;
  code: string;
  name: string;
  unit: 'DAY' | 'HOUR';
};

export type LeaveRequestRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveTypeId: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  totalUnits: string;
  status: LeaveRequestStatus;
  reason?: string;
  approverName?: string;
};

export type LeaveBalanceRecord = {
  employeeId: string;
  leaveTypeId: string;
  leaveTypeName: string;
  closingBalance: string;
};

export type PerformanceReviewRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewCycle: string;
  status: 'NOT_CONFIGURED' | 'PENDING' | 'IN_REVIEW' | 'COMPLETED';
  dueDate: string | null;
  reviewerName: string | null;
  summary: string;
};

export type OrgNode = {
  id: string;
  name: string;
  type: string;
  managerName?: string;
  headcount: number;
  children?: OrgNode[];
};

export type PaginatedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};
