import type { Request, Response } from 'express';

import { AttendanceService } from '../services/attendance.service.js';
import type { RequestContext } from '../types/hr.types.js';
import { sendSuccess } from '../utils/response.util.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  checkIn = async (request: Request, response: Response) => {
    const attendance = await this.attendanceService.checkIn(request.body, getContext(request));

    return sendSuccess(response, 201, 'Attendance checked in', attendance);
  };

  checkOut = async (request: Request, response: Response) => {
    const attendance = await this.attendanceService.checkOut(request.body, getContext(request));

    return sendSuccess(response, 200, 'Attendance checked out', attendance);
  };
}
