import 'dotenv/config';

import { z } from 'zod';

const booleanFromString = z.preprocess((value) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }

  return value;
}, z.boolean());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  AUTH_SERVICE_PORT: z.coerce.number().int().min(1).max(65535).default(4010),
  DATABASE_URL: z.string().min(1),
  AUTH_ACCESS_TOKEN_SECRET: z.string().min(32),
  AUTH_REFRESH_TOKEN_SECRET: z.string().min(32),
  AUTH_ACCESS_TOKEN_TTL: z.string().min(2).default('15m'),
  AUTH_REFRESH_TOKEN_TTL: z.string().min(2).default('7d'),
  AUTH_REFRESH_COOKIE_NAME: z.string().min(1).default('erp_refresh_token'),
  AUTH_COOKIE_DOMAIN: z.string().optional().transform((value) => value || undefined),
  AUTH_COOKIE_SECURE: booleanFromString.default(false),
  AUTH_BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  AUTH_JWT_ISSUER: z.string().min(1).default('erp-auth-service'),
  AUTH_JWT_AUDIENCE: z.string().min(1).default('erp-platform'),
});

export const env = envSchema.parse(process.env);
