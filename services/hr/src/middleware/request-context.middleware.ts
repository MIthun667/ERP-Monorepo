import type { RequestHandler } from 'express';

export const requestContextMiddleware: RequestHandler = (request, _response, next) => {
  const actorUserId = request.header('x-actor-user-id')?.trim();

  request.actorUserId = actorUserId || undefined;
  next();
};
