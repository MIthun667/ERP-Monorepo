import crypto from 'node:crypto';

import { SystemEventStatus } from '@prisma/client';

import { prisma } from '../lib/prisma.js';

type CreateSystemEventParams = {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  correlationId?: string;
  publishedBy?: string;
};

export class SystemEventRepository {
  async create(params: CreateSystemEventParams): Promise<void> {
    await prisma.systemEvent.create({
      data: {
        eventKey: crypto.randomUUID(),
        aggregateType: params.aggregateType,
        aggregateId: params.aggregateId,
        eventType: params.eventType,
        status: SystemEventStatus.PENDING,
        payload: params.payload as never,
        correlationId: params.correlationId,
        publishedBy: params.publishedBy,
      },
    });
  }
}
