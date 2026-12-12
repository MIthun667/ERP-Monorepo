import { z } from 'zod';

import { paginationQuerySchema, uuidParamSchema } from './common.validators.js';

export const listLeaveRequestsQuerySchema = paginationQuerySchema.extend({
  employeeId: z.string().uuid().optional(),
  status: z.enum(['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
});

export const createLeaveRequestSchema = z.object({
  employeeId: z.string().uuid(),
  leaveTypeId: z.string().uuid(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  totalUnits: z.string().regex(/^\d+(\.\d{1,2})?$/),
  reason: z.string().max(1000).optional(),
});

export const approveLeaveRequestParamsSchema = uuidParamSchema;

export const approveLeaveRequestSchema = z.object({
  approverEmployeeId: z.string().uuid().optional(),
});
