import type { Request, Response } from 'express';

import { AssignmentService } from '../services/assignment.service.js';
import type { RequestContext } from '../types/hr.types.js';
import { normalizePagination } from '../utils/pagination.util.js';
import { sendSuccess } from '../utils/response.util.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  list = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.assignmentService.list({
      ...pagination,
      employeeId: request.query.employeeId as string | undefined,
    });

    return sendSuccess(response, 200, 'Assignments loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  create = async (request: Request, response: Response) => {
    const result = await this.assignmentService.create(request.body, getContext(request));

    return sendSuccess(response, 201, 'Assignment created', result);
  };
}
