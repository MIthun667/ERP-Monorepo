import { AttendanceSource, AttendanceStatus } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import { startOfToday } from '../utils/date.util.js';

export class AttendanceRepository {
  async findOpenAttendanceForEmployee(employeeId: string) {
    return prisma.attendanceLog.findFirst({
      where: {
        employeeId,
        attendanceDate: startOfToday(),
        checkOutAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async createCheckIn(params: {
    employeeId: string;
    assignmentId?: string;
    locationId?: string;
    note?: string;
    actorUserId?: string;
  }) {
    return prisma.attendanceLog.create({
      data: {
        employeeId: params.employeeId,
        assignmentId: params.assignmentId,
        locationId: params.locationId,
        attendanceDate: startOfToday(),
        checkInAt: new Date(),
        source: AttendanceSource.WEB,
        status: AttendanceStatus.PRESENT,
        note: params.note,
        createdById: params.actorUserId,
        updatedById: params.actorUserId,
      },
    });
  }

  async updateCheckOut(attendanceId: string, note: string | undefined, actorUserId?: string) {
    return prisma.attendanceLog.update({
      where: {
        id: attendanceId,
      },
      data: {
        checkOutAt: new Date(),
        note,
        updatedById: actorUserId,
      },
    });
  }
}
