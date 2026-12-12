import { z } from 'zod';

import { paginationQuerySchema } from './common.validators.js';

export const listPositionsQuerySchema = paginationQuerySchema.extend({
  orgUnitId: z.string().uuid().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const createPositionSchema = z.object({
  code: z.string().min(1).max(50),
  title: z.string().min(1).max(150),
  orgUnitId: z.string().uuid(),
  locationId: z.string().uuid().optional(),
  parentPositionId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
  headcount: z.number().int().min(1).max(1000).optional(),
});
