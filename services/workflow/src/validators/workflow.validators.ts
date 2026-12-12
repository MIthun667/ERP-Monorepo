import { z } from 'zod';

import { paginationQuerySchema } from './common.validators.js';

export const createDefinitionSchema = z.object({
  code: z.string().min(1).max(80),
  version: z.number().int().min(1).optional(),
  name: z.string().min(1).max(160),
  description: z.string().max(1000).optional(),
  entityType: z.string().min(1).max(80).optional(),
  triggerEvent: z.string().min(1).max(120).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'DRAFT']).optional(),
  applicability: z.record(z.string(), z.unknown()).optional(),
  steps: z
    .array(
      z.object({
        stepKey: z.string().min(1).max(80),
        stepName: z.string().min(1).max(160),
        stepOrder: z.number().int().min(1),
        taskType: z.enum(['APPROVAL', 'REVIEW', 'ACTION', 'NOTIFICATION']).optional(),
        allowSendBack: z.boolean().optional(),
        slaMinutes: z.number().int().min(1).optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
        approver: z.object({
          strategyType: z.enum(['MANAGER', 'HR_MANAGER', 'FINANCE_MANAGER', 'ROLE', 'USER']),
          roleCode: z.string().min(1).optional(),
          userId: z.string().uuid().optional(),
          metadata: z.record(z.string(), z.unknown()).optional(),
        }),
        escalation: z
          .object({
            reminderAfterMinutes: z.number().int().min(1).optional(),
            escalateAfterMinutes: z.number().int().min(1).optional(),
            escalateToRoleCode: z.string().min(1).optional(),
            escalateToUserId: z.string().uuid().optional(),
            metadata: z.record(z.string(), z.unknown()).optional(),
          })
          .optional(),
      }),
    )
    .min(1),
});

export const listDefinitionsQuerySchema = paginationQuerySchema.extend({
  entityType: z.string().min(1).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'DRAFT']).optional(),
});

export const myTasksQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'SENT_BACK', 'CANCELLED']).optional(),
});

export const taskActionSchema = z.object({
  actionType: z.enum(['APPROVE', 'REJECT', 'SEND_BACK']),
  comment: z.string().max(2000).optional(),
});
