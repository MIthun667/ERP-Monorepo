import { AuditAction } from '@prisma/client';

import { AuditLogRepository } from '../repositories/audit-log.repository.js';
import { SystemEventRepository } from '../repositories/system-event.repository.js';
import type { RequestContext } from '../types/workflow.types.js';

type RecordWorkflowActivityParams = {
  auditAction: AuditAction;
  eventType: string;
  entityType: string;
  entityId: string;
  note: string;
  context: RequestContext;
  beforeState?: unknown;
  afterState?: unknown;
  payload?: Record<string, unknown>;
};

export class WorkflowAuditEventService {
  constructor(
    private readonly auditLogRepository: AuditLogRepository,
    private readonly systemEventRepository: SystemEventRepository,
  ) {}

  async record(params: RecordWorkflowActivityParams) {
    await Promise.all([
      this.auditLogRepository.create({
        actorUserId: params.context.actorUserId,
        action: params.auditAction,
        entityType: params.entityType,
        entityId: params.entityId,
        correlationId: params.context.correlationId,
        ipAddress: params.context.ipAddress,
        userAgent: params.context.userAgent,
        beforeState: params.beforeState,
        afterState: params.afterState,
        note: params.note,
      }),
      this.systemEventRepository.create({
        eventType: params.eventType,
        aggregateType: params.entityType,
        aggregateId: params.entityId,
        payload: params.payload ?? { entityId: params.entityId },
        correlationId: params.context.correlationId,
        publishedBy: params.context.actorUserId,
      }),
    ]);
  }
}
