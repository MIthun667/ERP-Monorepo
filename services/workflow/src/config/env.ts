import 'dotenv/config';

import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  WORKFLOW_SERVICE_PORT: z.coerce.number().int().min(1).max(65535).default(4070),
  DATABASE_URL: z.string().min(1),
});

export const env = envSchema.parse(process.env);
