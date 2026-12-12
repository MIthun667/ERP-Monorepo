import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(8),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const logoutSchema = z.object({}).strict();

export const createUserSchema = z
  .object({
    email: z.string().email().optional(),
    username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/).optional(),
    password: z.string().min(12).max(128),
    displayName: z.string().min(1).max(120),
    employeeId: z.string().uuid().optional(),
    roleCodes: z.array(z.string().min(1)).max(10).optional(),
  })
  .refine((value) => Boolean(value.email || value.username), {
    message: 'Either email or username is required',
    path: ['email'],
  });

export const assignRoleParamsSchema = z.object({
  id: z.string().uuid(),
});

export const assignRoleSchema = z.object({
  roleCode: z.string().min(1),
  orgUnitId: z.string().uuid().optional(),
  expiresAt: z.coerce.date().optional(),
});
