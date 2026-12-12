import { SessionStatus } from '@prisma/client';
import type { RequestHandler } from 'express';

import { AUTH_SCHEME } from '../constants/auth.constants.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { UnauthorizedError } from '../utils/error.util.js';
import { verifyAccessToken } from '../utils/token.util.js';

const authRepository = new AuthRepository();

export const requireAuth: RequestHandler = async (request, _response, next) => {
  try {
    const authorizationHeader = request.header('authorization');

    if (!authorizationHeader) {
      throw new UnauthorizedError('Authorization header is required');
    }

    const [scheme, token] = authorizationHeader.split(' ');

    if (scheme !== AUTH_SCHEME || !token) {
      throw new UnauthorizedError('Invalid authorization header format');
    }

    const claims = verifyAccessToken(token);

    if (!claims.sub) {
      throw new UnauthorizedError('Invalid access token subject');
    }

    const user = await authRepository.findUserById(claims.sub);
    const session = await authRepository.findSessionById(claims.sessionId);

    if (
      !user ||
      !session ||
      session.userId !== claims.sub ||
      session.status !== SessionStatus.ACTIVE ||
      session.revokedAt ||
      session.expiresAt <= new Date()
    ) {
      throw new UnauthorizedError('Authentication session is no longer valid');
    }

    request.auth = {
      userId: user.id,
      sessionId: claims.sessionId,
      roles: user.roles.map((role) => role.code),
      permissions: user.permissions,
      orgUnitIds: Array.from(
        new Set(user.roles.map((role) => role.orgUnitId).filter((value): value is string => Boolean(value))),
      ),
    };

    next();
  } catch (error) {
    next(error);
  }
};
