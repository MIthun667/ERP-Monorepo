import type { Request, Response } from 'express';

import { PositionService } from '../services/position.service.js';
import type { RequestContext } from '../types/hr.types.js';
import { normalizePagination } from '../utils/pagination.util.js';
import { sendSuccess } from '../utils/response.util.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  list = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.positionService.list({
      ...pagination,
      orgUnitId: request.query.orgUnitId as string | undefined,
      status: request.query.status as 'ACTIVE' | 'INACTIVE' | undefined,
    });

    return sendSuccess(response, 200, 'Positions loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  create = async (request: Request, response: Response) => {
    const position = await this.positionService.create(request.body, getContext(request));

    return sendSuccess(response, 201, 'Position created', position);
  };
}
