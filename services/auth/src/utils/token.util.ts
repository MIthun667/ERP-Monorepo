import { createHash, randomUUID } from 'node:crypto';

import type { CookieOptions } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import type { AccessTokenClaims, RefreshTokenClaims, TokenPair, UserAccessProfile } from '../types/auth.types.js';
import { UnauthorizedError } from './error.util.js';

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

export const hashRefreshToken = hashToken;

const signToken = (
  subject: string,
  payload: AccessTokenClaims | RefreshTokenClaims,
  secret: string,
  expiresIn: string,
): string => {
  return jwt.sign(payload, secret, {
    subject,
    expiresIn,
    issuer: env.AUTH_JWT_ISSUER,
    audience: env.AUTH_JWT_AUDIENCE,
  });
};

export const issueTokenPair = (
  user: Omit<UserAccessProfile, 'passwordHash'>,
  sessionId: string,
): TokenPair => {
  const accessToken = signToken(
    user.id,
    {
      type: 'access',
      sessionId,
      roles: user.roles.map((role) => role.code),
      permissions: user.permissions,
    },
    env.AUTH_ACCESS_TOKEN_SECRET,
    env.AUTH_ACCESS_TOKEN_TTL,
  );

  const refreshToken = signToken(
    user.id,
    {
      type: 'refresh',
      sessionId,
    },
    env.AUTH_REFRESH_TOKEN_SECRET,
    env.AUTH_REFRESH_TOKEN_TTL,
  );

  return {
    accessToken,
    refreshToken,
    refreshTokenExpiresAt: new Date(Date.now() + msFromDuration(env.AUTH_REFRESH_TOKEN_TTL)),
  };
};

export const verifyAccessToken = (token: string): jwt.JwtPayload & AccessTokenClaims => {
  const decoded = jwt.verify(token, env.AUTH_ACCESS_TOKEN_SECRET, {
    issuer: env.AUTH_JWT_ISSUER,
    audience: env.AUTH_JWT_AUDIENCE,
  });

  if (typeof decoded === 'string' || decoded.type !== 'access') {
    throw new UnauthorizedError('Invalid access token');
  }

  return decoded as jwt.JwtPayload & AccessTokenClaims;
};

export const verifyRefreshToken = (token: string): jwt.JwtPayload & RefreshTokenClaims => {
  const decoded = jwt.verify(token, env.AUTH_REFRESH_TOKEN_SECRET, {
    issuer: env.AUTH_JWT_ISSUER,
    audience: env.AUTH_JWT_AUDIENCE,
  });

  if (typeof decoded === 'string' || decoded.type !== 'refresh') {
    throw new UnauthorizedError('Invalid refresh token');
  }

  return decoded as jwt.JwtPayload & RefreshTokenClaims;
};

export const buildRefreshCookieOptions = (expiresAt: Date): CookieOptions => ({
  httpOnly: true,
  secure: env.AUTH_COOKIE_SECURE,
  sameSite: 'strict',
  domain: env.AUTH_COOKIE_DOMAIN,
  path: '/api/v1/auth',
  expires: expiresAt,
});

export const clearRefreshCookieOptions = (): CookieOptions => ({
  ...buildRefreshCookieOptions(new Date(0)),
  expires: new Date(0),
});

export const generateSessionId = (): string => randomUUID();

const msFromDuration = (value: string): number => {
  const match = value.trim().match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error(`Unsupported duration format: ${value}`);
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case 's':
      return amount * 1000;
    case 'm':
      return amount * 60 * 1000;
    case 'h':
      return amount * 60 * 60 * 1000;
    case 'd':
      return amount * 24 * 60 * 60 * 1000;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
};
