import type { Request, Response } from 'express';

import { env } from '../config/env.js';
import { AuthService } from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.util.js';
import { buildRefreshCookieOptions, clearRefreshCookieOptions } from '../utils/token.util.js';

const getRequestMetadata = (request: Request) => ({
  correlationId: request.correlationId,
  ipAddress: request.ip ?? null,
  userAgent: request.get('user-agent') ?? null,
});

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (request: Request, response: Response): Promise<Response> => {
    const result = await this.authService.login(
      request.body.identifier,
      request.body.password,
      getRequestMetadata(request),
    );

    response.cookie(
      env.AUTH_REFRESH_COOKIE_NAME,
      result.refreshToken,
      buildRefreshCookieOptions(result.refreshTokenExpiresAt),
    );

    return sendSuccess(response, 200, 'Login successful', {
      accessToken: result.accessToken,
      user: result.user,
    });
  };

  refresh = async (request: Request, response: Response): Promise<Response> => {
    const refreshToken = request.body.refreshToken ?? request.cookies?.[env.AUTH_REFRESH_COOKIE_NAME];
    const result = await this.authService.refresh(refreshToken, getRequestMetadata(request));

    response.cookie(
      env.AUTH_REFRESH_COOKIE_NAME,
      result.refreshToken,
      buildRefreshCookieOptions(result.refreshTokenExpiresAt),
    );

    return sendSuccess(response, 200, 'Token refresh successful', {
      accessToken: result.accessToken,
      user: result.user,
    });
  };

  logout = async (request: Request, response: Response): Promise<Response> => {
    await this.authService.logout(request.auth!.userId, request.auth!.sessionId, getRequestMetadata(request));

    response.clearCookie(env.AUTH_REFRESH_COOKIE_NAME, clearRefreshCookieOptions());

    return sendSuccess(response, 200, 'Logout successful', null);
  };

  me = async (request: Request, response: Response): Promise<Response> => {
    const user = await this.authService.getCurrentUser(request.auth!.userId);

    return sendSuccess(response, 200, 'Current user loaded', {
      user,
    });
  };

  createUser = async (request: Request, response: Response): Promise<Response> => {
    const user = await this.authService.createUser(
      {
        ...request.body,
        actorUserId: request.auth!.userId,
      },
      getRequestMetadata(request),
    );

    return sendSuccess(response, 201, 'User created', {
      user,
    });
  };

  assignRole = async (request: Request, response: Response): Promise<Response> => {
    const result = await this.authService.assignRole(
      {
        userId: request.params.id,
        roleCode: request.body.roleCode,
        orgUnitId: request.body.orgUnitId,
        expiresAt: request.body.expiresAt,
        actorUserId: request.auth!.userId,
      },
      getRequestMetadata(request),
    );

    return sendSuccess(
      response,
      result.alreadyAssigned ? 200 : 201,
      result.alreadyAssigned ? 'Role already assigned' : 'Role assigned',
      {
        user: result.user,
        alreadyAssigned: result.alreadyAssigned,
      },
    );
  };
}
