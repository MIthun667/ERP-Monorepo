export type RequestContext = {
  correlationId?: string;
  actorUserId?: string;
  ipAddress: string | null;
  userAgent: string | null;
};

export type PaginationQuery = {
  page: number;
  pageSize: number;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type EmployeeListFilters = PaginationQuery & {
  search?: string;
  orgUnitId?: string;
  status?: string;
};

export type PositionListFilters = PaginationQuery & {
  orgUnitId?: string;
  status?: 'ACTIVE' | 'INACTIVE';
};

export type AssignmentListFilters = PaginationQuery & {
  employeeId?: string;
};

export type LeaveRequestListFilters = PaginationQuery & {
  employeeId?: string;
  status?: string;
};

export type CreateEmployeeInput = {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  workEmail?: string;
  personalEmail?: string;
  phoneNumber?: string;
  employmentStatus?: 'DRAFT' | 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'TERMINATED';
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN' | 'TEMPORARY';
  hireDate?: string;
  terminationDate?: string;
  dateOfBirth?: string;
};

export type UpdateEmployeeInput = Partial<Omit<CreateEmployeeInput, 'employeeNumber'>>;

export type CreatePositionInput = {
  code: string;
  title: string;
  orgUnitId: string;
  locationId?: string;
  parentPositionId?: string;
  isActive?: boolean;
  headcount?: number;
};

export type CreateAssignmentInput = {
  employeeId: string;
  orgUnitId: string;
  positionId: string;
  managerEmployeeId?: string;
  locationId?: string;
  status?: 'PLANNED' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
  isPrimary?: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  note?: string;
};

export type CheckInInput = {
  employeeId: string;
  assignmentId?: string;
  locationId?: string;
  note?: string;
};

export type CheckOutInput = {
  employeeId: string;
  note?: string;
};

export type CreateLeaveRequestInput = {
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  totalUnits: string;
  reason?: string;
};

export type ApproveLeaveRequestInput = {
  id: string;
  approverEmployeeId?: string;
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
