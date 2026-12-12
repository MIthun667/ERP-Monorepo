import type { RequestHandler } from 'express';

import { UnauthorizedError } from '../utils/error.util.js';

export const requestAuthMiddleware: RequestHandler = (request, _response, next) => {
  const actorUserId = request.header('x-actor-user-id')?.trim();
  const actorRoleCodes = request
    .header('x-actor-role-codes')
    ?.split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (!actorUserId) {
    return next(new UnauthorizedError('x-actor-user-id header is required'));
  }

  request.actorUserId = actorUserId;
  request.actorRoleCodes = actorRoleCodes ?? [];
  next();
};
