import { z } from 'zod';

import { paginationQuerySchema } from './common.validators.js';

export const listAssignmentsQuerySchema = paginationQuerySchema.extend({
  employeeId: z.string().uuid().optional(),
});

export const createAssignmentSchema = z.object({
  employeeId: z.string().uuid(),
  orgUnitId: z.string().uuid(),
  positionId: z.string().uuid(),
  managerEmployeeId: z.string().uuid().optional(),
  locationId: z.string().uuid().optional(),
  status: z.enum(['PLANNED', 'ACTIVE', 'ENDED', 'CANCELLED']).optional(),
  isPrimary: z.boolean().optional(),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  effectiveTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(500).optional(),
});
