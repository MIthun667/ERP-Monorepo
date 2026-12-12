import type { Request, Response } from 'express';

import { LeaveService } from '../services/leave.service.js';
import type { RequestContext } from '../types/hr.types.js';
import { normalizePagination } from '../utils/pagination.util.js';
import { sendSuccess } from '../utils/response.util.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  list = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.leaveService.list({
      ...pagination,
      employeeId: request.query.employeeId as string | undefined,
      status: request.query.status as string | undefined,
    });

    return sendSuccess(response, 200, 'Leave requests loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  create = async (request: Request, response: Response) => {
    const leaveRequest = await this.leaveService.create(request.body, getContext(request));

    return sendSuccess(response, 201, 'Leave request submitted', leaveRequest);
  };

  approve = async (request: Request, response: Response) => {
    const leaveRequest = await this.leaveService.approve(
      {
        id: request.params.id,
        approverEmployeeId: request.body.approverEmployeeId,
      },
      getContext(request),
    );

    return sendSuccess(response, 200, 'Leave request approved', leaveRequest);
  };
}
