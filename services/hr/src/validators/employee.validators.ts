import { z } from 'zod';

import { paginationQuerySchema } from './common.validators.js';

export const listEmployeesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).optional(),
  orgUnitId: z.string().uuid().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED']).optional(),
});

export const createEmployeeSchema = z.object({
  employeeNumber: z.string().min(1).max(50),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  preferredName: z.string().max(100).optional(),
  workEmail: z.string().email().optional(),
  personalEmail: z.string().email().optional(),
  phoneNumber: z.string().max(30).optional(),
  employmentStatus: z.enum(['DRAFT', 'ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED']).optional(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN', 'TEMPORARY']).optional(),
  hireDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  terminationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const updateEmployeeSchema = createEmployeeSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: 'At least one field is required for update',
  },
);
