export const HR_BASE_PATH = '/api/v1/hr';

export const HR_EVENT_TYPES = {
  employeeCreated: 'HR.EMPLOYEE_CREATED',
  employeeUpdated: 'HR.EMPLOYEE_UPDATED',
  positionCreated: 'HR.POSITION_CREATED',
  assignmentCreated: 'HR.ASSIGNMENT_CREATED',
  attendanceCheckedIn: 'HR.ATTENDANCE_CHECKED_IN',
  attendanceCheckedOut: 'HR.ATTENDANCE_CHECKED_OUT',
  leaveRequestSubmitted: 'HR.LEAVE_REQUEST_SUBMITTED',
  leaveRequestApproved: 'HR.LEAVE_REQUEST_APPROVED',
} as const;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
