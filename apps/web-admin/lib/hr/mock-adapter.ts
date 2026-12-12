import {
  assignmentsSeed,
  attendanceSeed,
  employeeDetailsSeed,
  employeesSeed,
  leaveBalancesSeed,
  leaveRequestsSeed,
  leaveTypesSeed,
  orgNodes,
  performanceReviewsSeed,
  positionsSeed,
} from './mock-data';
import type {
  CreateAssignmentPayload,
  CreateEmployeePayload,
  CreateLeavePayload,
  CreatePositionPayload,
  HrDataAdapter,
  UpdateEmployeePayload,
} from './api';
import type {
  AssignmentRecord,
  AttendanceOverview,
  EmployeeDetail,
  EmployeeRecord,
  LeaveRequestRecord,
  PaginatedResponse,
  PositionRecord,
} from '../../types/hr';

let employees = [...employeesSeed];
let employeeDetails = [...employeeDetailsSeed];
let positions = [...positionsSeed];
let assignments = [...assignmentsSeed];
let attendanceLogs = [...attendanceSeed];
let leaveRequests = [...leaveRequestsSeed];

const paginate = <T>(items: T[]): PaginatedResponse<T> => ({
  items,
  page: 1,
  pageSize: items.length,
  total: items.length,
});

const syncEmployeeSnapshots = () => {
  employees = employees.map((employee) => {
    const assignment = assignments.find(
      (item) => item.employeeId === employee.id && item.status === 'ACTIVE' && item.isPrimary,
    );

    return {
      ...employee,
      orgUnitName: assignment?.orgUnitName,
      positionTitle: assignment?.positionTitle,
      managerName: assignment?.managerName,
    };
  });

  employeeDetails = employees.map((employee) => {
    const itemAssignments = assignments
      .filter((assignment) => assignment.employeeId === employee.id)
      .sort((left, right) => right.effectiveFrom.localeCompare(left.effectiveFrom));

    return {
      ...employee,
      currentAssignment: itemAssignments.find((item) => item.status === 'ACTIVE'),
      assignments: itemAssignments,
    };
  });
};

syncEmployeeSnapshots();

export const hrMockAdapter: HrDataAdapter = {
  async listEmployees(filters) {
    let result = [...employees];

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      result = result.filter((employee) =>
        [employee.firstName, employee.lastName, employee.employeeNumber, employee.workEmail]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(search)),
      );
    }

    if (filters?.status) {
      result = result.filter((employee) => employee.employmentStatus === filters.status);
    }

    return paginate(result);
  },

  async getEmployee(id) {
    const employee = employeeDetails.find((item) => item.id === id);

    if (!employee) {
      throw new Error('Employee not found');
    }

    return employee;
  },

  async createEmployee(payload) {
    const employee: EmployeeRecord = {
      id: `emp-${crypto.randomUUID()}`,
      employeeNumber: payload.employeeNumber,
      firstName: payload.firstName,
      lastName: payload.lastName,
      preferredName: payload.preferredName,
      workEmail: payload.workEmail,
      personalEmail: payload.personalEmail,
      phoneNumber: payload.phoneNumber,
      employmentStatus: payload.employmentStatus as EmployeeRecord['employmentStatus'],
      employmentType: payload.employmentType,
    };

    employees = [employee, ...employees];
    syncEmployeeSnapshots();

    return employee;
  },

  async updateEmployee(id, payload) {
    const current = employees.find((employee) => employee.id === id);

    if (!current) {
      throw new Error('Employee not found');
    }

    const updated = { ...current, ...payload };
    employees = employees.map((employee) => (employee.id === id ? updated : employee));
    syncEmployeeSnapshots();

    return updated;
  },

  async listPositions(filters) {
    let result = [...positions];

    if (filters?.orgUnitId) {
      result = result.filter((position) => position.orgUnitId === filters.orgUnitId);
    }

    if (filters?.status) {
      result = result.filter((position) => position.status === filters.status);
    }

    return paginate(result);
  },

  async createPosition(payload) {
    const position: PositionRecord = {
      id: `pos-${crypto.randomUUID()}`,
      code: payload.code,
      title: payload.title,
      orgUnitId: payload.orgUnitId,
      orgUnitName: orgNodes[0]?.children?.find((item) => item.id === payload.orgUnitId)?.name ?? 'Org Unit',
      headcount: payload.headcount,
      status: payload.isActive ? 'ACTIVE' : 'INACTIVE',
    };

    positions = [position, ...positions];

    return position;
  },

  async listAssignments(filters) {
    let result = [...assignments];

    if (filters?.employeeId) {
      result = result.filter((assignment) => assignment.employeeId === filters.employeeId);
    }

    return paginate(result);
  },

  async createAssignment(payload) {
    const employee = employees.find((item) => item.id === payload.employeeId);
    const position = positions.find((item) => item.id === payload.positionId);

    if (!employee || !position) {
      throw new Error('Assignment references are invalid');
    }

    assignments = assignments.map((assignment) => {
      if (assignment.employeeId === payload.employeeId && assignment.isPrimary && assignment.status === 'ACTIVE') {
        return {
          ...assignment,
          status: 'ENDED' as const,
          effectiveTo: payload.effectiveFrom,
        };
      }

      return assignment;
    });

    const assignment: AssignmentRecord = {
      id: `asg-${crypto.randomUUID()}`,
      employeeId: payload.employeeId,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      orgUnitId: payload.orgUnitId,
      orgUnitName: orgNodes[0]?.children?.find((item) => item.id === payload.orgUnitId)?.name ?? 'Org Unit',
      positionId: payload.positionId,
      positionTitle: position.title,
      managerName: employees.find((item) => item.id === payload.managerEmployeeId)
        ? `${employees.find((item) => item.id === payload.managerEmployeeId)?.firstName} ${employees.find((item) => item.id === payload.managerEmployeeId)?.lastName}`
        : undefined,
      status: 'ACTIVE',
      isPrimary: payload.isPrimary,
      effectiveFrom: payload.effectiveFrom,
      effectiveTo: payload.effectiveTo,
      note: payload.note,
    };

    assignments = [assignment, ...assignments];
    syncEmployeeSnapshots();

    return assignment;
  },

  async getAttendanceOverview() {
    return {
      openSessions: attendanceLogs.filter((item) => item.status === 'OPEN'),
      recentLogs: [...attendanceLogs].sort((left, right) => right.checkInAt.localeCompare(left.checkInAt)),
    } satisfies AttendanceOverview;
  },

  async checkIn(employeeId) {
    const employee = employees.find((item) => item.id === employeeId);

    if (!employee) {
      throw new Error('Employee not found');
    }

    attendanceLogs = [
      {
        id: `att-${crypto.randomUUID()}`,
        employeeId,
        employeeName: `${employee.firstName} ${employee.lastName}`,
        checkInAt: new Date().toISOString(),
        status: 'OPEN',
        locationName: employee.orgUnitName,
      },
      ...attendanceLogs.filter((item) => !(item.employeeId === employeeId && item.status === 'OPEN')),
    ];

    return this.getAttendanceOverview();
  },

  async checkOut(employeeId) {
    attendanceLogs = attendanceLogs.map((item) =>
      item.employeeId === employeeId && item.status === 'OPEN'
        ? {
            ...item,
            status: 'CLOSED',
            checkOutAt: new Date().toISOString(),
          }
        : item,
    );

    return this.getAttendanceOverview();
  },

  async listLeaveRequests(filters) {
    let result = [...leaveRequests];

    if (filters?.employeeId) {
      result = result.filter((item) => item.employeeId === filters.employeeId);
    }

    if (filters?.status) {
      result = result.filter((item) => item.status === filters.status);
    }

    return paginate(result);
  },

  async createLeaveRequest(payload) {
    const employee = employees.find((item) => item.id === payload.employeeId);
    const leaveType = leaveTypesSeed.find((item) => item.id === payload.leaveTypeId);

    if (!employee || !leaveType) {
      throw new Error('Leave request references are invalid');
    }

    const leaveRequest: LeaveRequestRecord = {
      id: `leave-${crypto.randomUUID()}`,
      employeeId: payload.employeeId,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      leaveTypeId: payload.leaveTypeId,
      leaveTypeName: leaveType.name,
      startDate: payload.startDate,
      endDate: payload.endDate,
      totalUnits: payload.totalUnits,
      status: 'PENDING',
      reason: payload.reason,
    };

    leaveRequests = [leaveRequest, ...leaveRequests];

    return leaveRequest;
  },

  async approveLeaveRequest(id) {
    const current = leaveRequests.find((item) => item.id === id);

    if (!current) {
      throw new Error('Leave request not found');
    }

    const updated = {
      ...current,
      status: 'APPROVED' as const,
      approverName: 'Nadia Karim',
    };

    leaveRequests = leaveRequests.map((item) => (item.id === id ? updated : item));

    return updated;
  },

  async listPerformanceReviews() {
    return performanceReviewsSeed;
  },

  async listLeaveTypes() {
    return leaveTypesSeed;
  },

  async listLeaveBalances() {
    return leaveBalancesSeed;
  },

  async getOrgHierarchy() {
    return orgNodes;
  },
};
