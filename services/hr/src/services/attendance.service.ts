import { AuditAction } from '@prisma/client';

import { HR_EVENT_TYPES } from '../constants/hr.constants.js';
import { AssignmentRepository } from '../repositories/assignment.repository.js';
import { AttendanceRepository } from '../repositories/attendance.repository.js';
import { ReferenceRepository } from '../repositories/reference.repository.js';
import type { CheckInInput, CheckOutInput, RequestContext } from '../types/hr.types.js';
import { ConflictError, NotFoundError } from '../utils/error.util.js';
import { HrAuditEventService } from './hr-audit-event.service.js';

export class AttendanceService {
  constructor(
    private readonly attendanceRepository: AttendanceRepository,
    private readonly assignmentRepository: AssignmentRepository,
    private readonly referenceRepository: ReferenceRepository,
    private readonly auditEventService: HrAuditEventService,
  ) {}

  async checkIn(input: CheckInInput, context: RequestContext) {
    const employee = await this.assignmentRepository.findEmployeeById(input.employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    if (input.locationId) {
      const location = await this.referenceRepository.findLocationById(input.locationId);

      if (!location) {
        throw new NotFoundError('Location not found');
      }
    }

    const openAttendance = await this.attendanceRepository.findOpenAttendanceForEmployee(input.employeeId);

    if (openAttendance) {
      throw new ConflictError('Employee already has an open attendance record for today');
    }

    const attendance = await this.attendanceRepository.createCheckIn({
      ...input,
      actorUserId: context.actorUserId,
    });

    await this.auditEventService.record({
      auditAction: AuditAction.CREATE,
      eventType: HR_EVENT_TYPES.attendanceCheckedIn,
      entityType: 'attendance_log',
      entityId: attendance.id,
      context,
      note: 'Attendance check-in recorded',
      afterState: attendance,
      payload: {
        attendanceId: attendance.id,
        employeeId: attendance.employeeId,
      },
    });

    return attendance;
  }

  async checkOut(input: CheckOutInput, context: RequestContext) {
    const employee = await this.assignmentRepository.findEmployeeById(input.employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    const openAttendance = await this.attendanceRepository.findOpenAttendanceForEmployee(input.employeeId);

    if (!openAttendance) {
      throw new ConflictError('No open attendance record found for checkout');
    }

    const attendance = await this.attendanceRepository.updateCheckOut(
      openAttendance.id,
      input.note,
      context.actorUserId,
    );

    await this.auditEventService.record({
      auditAction: AuditAction.UPDATE,
      eventType: HR_EVENT_TYPES.attendanceCheckedOut,
      entityType: 'attendance_log',
      entityId: attendance.id,
      context,
      note: 'Attendance check-out recorded',
      beforeState: openAttendance,
      afterState: attendance,
      payload: {
        attendanceId: attendance.id,
        employeeId: attendance.employeeId,
      },
    });

    return attendance;
  }
}
