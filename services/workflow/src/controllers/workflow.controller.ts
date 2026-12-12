import type { Request, Response } from 'express';

import { WorkflowService } from '../services/workflow.service.js';
import { normalizePagination } from '../utils/pagination.util.js';
import { sendSuccess } from '../utils/response.util.js';
import type { RequestContext } from '../types/workflow.types.js';

const getContext = (request: Request): RequestContext => ({
  correlationId: request.correlationId,
  actorUserId: request.actorUserId!,
  roleCodes: request.actorRoleCodes ?? [],
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  listDefinitions = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.workflowService.listDefinitions({
      ...pagination,
      entityType: request.query.entityType as string | undefined,
      status: request.query.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT' | undefined,
    });

    return sendSuccess(response, 200, 'Workflow definitions loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  createDefinition = async (request: Request, response: Response) => {
    const definition = await this.workflowService.createDefinition(request.body, getContext(request));

    return sendSuccess(response, 201, 'Workflow definition created', definition);
  };

  getInstance = async (request: Request, response: Response) => {
    const instance = await this.workflowService.getInstanceById(request.params.id);

    return sendSuccess(response, 200, 'Workflow instance loaded', instance);
  };

  getMyTasks = async (request: Request, response: Response) => {
    const pagination = normalizePagination(
      request.query.page as number | undefined,
      request.query.pageSize as number | undefined,
    );

    const result = await this.workflowService.listMyTasks(
      {
        ...pagination,
        status: request.query.status as
          | 'PENDING'
          | 'IN_PROGRESS'
          | 'APPROVED'
          | 'REJECTED'
          | 'SENT_BACK'
          | 'CANCELLED'
          | undefined,
      },
      getContext(request),
    );

    return sendSuccess(response, 200, 'Workflow tasks loaded', result.items, {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: result.total,
    });
  };

  actOnTask = async (request: Request, response: Response) => {
    const result = await this.workflowService.actOnTask(
      {
        taskId: request.params.id,
        actionType: request.body.actionType,
        comment: request.body.comment,
      },
      getContext(request),
    );

    return sendSuccess(response, 200, 'Workflow task action recorded', result);
  };
}
