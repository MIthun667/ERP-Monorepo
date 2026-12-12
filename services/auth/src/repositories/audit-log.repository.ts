import { AuditAction } from '@prisma/client';

import { prisma } from '../lib/prisma.js';

type CreateAuditLogParams = {
  actorUserId?: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  correlationId?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  beforeState?: unknown;
  afterState?: unknown;
  note?: string;
};

export class AuditLogRepository {
  async create(params: CreateAuditLogParams): Promise<void> {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        correlationId: params.correlationId,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        beforeState: params.beforeState as never,
        afterState: params.afterState as never,
        note: params.note,
      },
    });
  }
}
