import { z } from 'zod';

export const checkInSchema = z.object({
  employeeId: z.string().uuid(),
  assignmentId: z.string().uuid().optional(),
  locationId: z.string().uuid().optional(),
  note: z.string().max(500).optional(),
});

export const checkOutSchema = z.object({
  employeeId: z.string().uuid(),
  note: z.string().max(500).optional(),
});
