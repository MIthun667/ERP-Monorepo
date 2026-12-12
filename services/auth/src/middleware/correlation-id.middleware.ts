import { randomUUID } from 'node:crypto';

import type { RequestHandler } from 'express';

export const correlationIdMiddleware: RequestHandler = (request, response, next) => {
  const headerValue = request.header('x-correlation-id');
  const correlationId = headerValue?.trim() || randomUUID();

  request.correlationId = correlationId;
  response.setHeader('x-correlation-id', correlationId);

  next();
};
