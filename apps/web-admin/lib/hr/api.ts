import type {
  AssignmentRecord,
  AttendanceOverview,
  EmployeeDetail,
  EmployeeRecord,
  LeaveBalanceRecord,
  LeaveRequestRecord,
  LeaveTypeRecord,
  OrgNode,
  PaginatedResponse,
  PerformanceReviewRecord,
  PositionRecord,
} from '../../types/hr';

export type EmployeeFilters = {
  search?: string;
  orgUnitId?: string;
  status?: string;
};

export type PositionFilters = {
  orgUnitId?: string;
  status?: 'ACTIVE' | 'INACTIVE';
};

export type AssignmentFilters = {
  employeeId?: string;
};

export type LeaveFilters = {
  employeeId?: string;
  status?: string;
};

export type CreateEmployeePayload = {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  workEmail?: string;
  personalEmail?: string;
  phoneNumber?: string;
  employmentStatus: string;
  employmentType: string;
};

export type UpdateEmployeePayload = Partial<CreateEmployeePayload>;

export type CreatePositionPayload = {
  code: string;
  title: string;
  orgUnitId: string;
  headcount: number;
  isActive: boolean;
};

export type CreateAssignmentPayload = {
  employeeId: string;
  orgUnitId: string;
  positionId: string;
  managerEmployeeId?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isPrimary: boolean;
  note?: string;
};

export type CreateLeavePayload = {
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  totalUnits: string;
  reason?: string;
};

export interface HrDataAdapter {
  listEmployees(filters?: EmployeeFilters): Promise<PaginatedResponse<EmployeeRecord>>;
  getEmployee(id: string): Promise<EmployeeDetail>;
  createEmployee(payload: CreateEmployeePayload): Promise<EmployeeRecord>;
  updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<EmployeeRecord>;
  listPositions(filters?: PositionFilters): Promise<PaginatedResponse<PositionRecord>>;
  createPosition(payload: CreatePositionPayload): Promise<PositionRecord>;
  listAssignments(filters?: AssignmentFilters): Promise<PaginatedResponse<AssignmentRecord>>;
  createAssignment(payload: CreateAssignmentPayload): Promise<AssignmentRecord>;
  getAttendanceOverview(): Promise<AttendanceOverview>;
  checkIn(employeeId: string): Promise<AttendanceOverview>;
  checkOut(employeeId: string): Promise<AttendanceOverview>;
  listLeaveRequests(filters?: LeaveFilters): Promise<PaginatedResponse<LeaveRequestRecord>>;
  createLeaveRequest(payload: CreateLeavePayload): Promise<LeaveRequestRecord>;
  approveLeaveRequest(id: string): Promise<LeaveRequestRecord>;
  listPerformanceReviews(): Promise<PerformanceReviewRecord[]>;
  listLeaveTypes(): Promise<LeaveTypeRecord[]>;
  listLeaveBalances(): Promise<LeaveBalanceRecord[]>;
  getOrgHierarchy(): Promise<OrgNode[]>;
}
