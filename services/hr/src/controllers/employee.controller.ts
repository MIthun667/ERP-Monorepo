import type { Request, Response } from 'express';

import { EmployeeService } from '../services/employee.service.js';
import type { RequestContext } from '../types/hr.types.js';
import { normalizePagination } from '../utils/pagination.util.js';
import { sendSuccess } from '../utils/response.util.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  list = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.employeeService.list({
      ...pagination,
      search: request.query.search as string | undefined,
      orgUnitId: request.query.orgUnitId as string | undefined,
      status: request.query.status as string | undefined,
    });

    return sendSuccess(response, 200, 'Employees loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  getById = async (request: Request, response: Response) => {
    const employee = await this.employeeService.getById(request.params.id);

    return sendSuccess(response, 200, 'Employee loaded', employee);
  };

  create = async (request: Request, response: Response) => {
    const employee = await this.employeeService.create(request.body, getContext(request));

    return sendSuccess(response, 201, 'Employee created', employee);
  };

  update = async (request: Request, response: Response) => {
    const employee = await this.employeeService.update(
      request.params.id,
      request.body,
      getContext(request),
    );

    return sendSuccess(response, 200, 'Employee updated', employee);
  };
}
