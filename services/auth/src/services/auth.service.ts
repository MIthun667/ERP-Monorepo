import { AuditAction, SessionStatus, UserStatus } from '@prisma/client';

import { AUTH_ENTITY_TYPE } from '../constants/auth.constants.js';
import { AuditLogRepository } from '../repositories/audit-log.repository.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import type {
  AssignRoleInput,
  CreateUserInput,
  LoginResult,
  RequestMetadata,
  UserAccessProfile,
} from '../types/auth.types.js';
import { NotFoundError, UnauthorizedError } from '../utils/error.util.js';
import { hashPassword, verifyPassword } from '../utils/password.util.js';
import {
  generateSessionId,
  hashRefreshToken,
  issueTokenPair,
  verifyRefreshToken,
} from '../utils/token.util.js';

const sanitizeUser = (user: UserAccessProfile): Omit<UserAccessProfile, 'passwordHash'> => ({
  id: user.id,
  email: user.email,
  username: user.username,
  displayName: user.displayName,
  status: user.status,
  employeeId: user.employeeId,
  roles: user.roles,
  permissions: user.permissions,
});

export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async login(
    identifier: string,
    password: string,
    metadata: RequestMetadata,
  ): Promise<LoginResult> {
    const user = await this.authRepository.findUserByIdentifier(identifier);

    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('User account is not active');
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const safeUser = sanitizeUser(user);
    const sessionId = generateSessionId();
    const tokenPair = issueTokenPair(safeUser, sessionId);

    await this.authRepository.createSession({
      sessionId,
      userId: user.id,
      refreshTokenHash: hashRefreshToken(tokenPair.refreshToken),
      expiresAt: tokenPair.refreshTokenExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    await this.auditLogRepository.create({
      actorUserId: user.id,
      action: AuditAction.LOGIN,
      entityType: AUTH_ENTITY_TYPE,
      entityId: user.id,
      correlationId: metadata.correlationId,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
      afterState: {
        sessionId,
      },
      note: 'User login successful',
    });

    return {
      accessToken: tokenPair.accessToken,
      refreshToken: tokenPair.refreshToken,
      refreshTokenExpiresAt: tokenPair.refreshTokenExpiresAt,
      user: safeUser,
    };
  }

  async refresh(refreshToken: string, metadata: RequestMetadata): Promise<LoginResult> {
    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token is required');
    }

    const claims = verifyRefreshToken(refreshToken);

    if (!claims.sub) {
      throw new UnauthorizedError('Invalid refresh token subject');
    }

    const session = await this.authRepository.findSessionById(claims.sessionId);

    if (!session || session.userId !== claims.sub) {
      throw new UnauthorizedError('Refresh session not found');
    }

    if (session.status !== SessionStatus.ACTIVE || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedError('Refresh session is not active');
    }

    if (hashRefreshToken(refreshToken) !== session.refreshTokenHash) {
      throw new UnauthorizedError('Refresh token has been rotated or revoked');
    }

    if (session.user.status !== UserStatus.ACTIVE || session.user.deletedAt) {
      throw new UnauthorizedError('User account is not active');
    }

    const user = await this.authRepository.findUserById(session.userId);

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    const safeUser = sanitizeUser(user);
    const tokenPair = issueTokenPair(safeUser, session.id);

    await this.authRepository.rotateSessionRefreshToken({
      sessionId: session.id,
      refreshTokenHash: hashRefreshToken(tokenPair.refreshToken),
      expiresAt: tokenPair.refreshTokenExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    await this.auditLogRepository.create({
      actorUserId: user.id,
      action: AuditAction.LOGIN,
      entityType: AUTH_ENTITY_TYPE,
      entityId: user.id,
      correlationId: metadata.correlationId,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
      afterState: {
        sessionId: session.id,
        rotated: true,
      },
      note: 'Refresh token rotation successful',
    });

    return {
      accessToken: tokenPair.accessToken,
      refreshToken: tokenPair.refreshToken,
      refreshTokenExpiresAt: tokenPair.refreshTokenExpiresAt,
      user: safeUser,
    };
  }

  async logout(userId: string, sessionId: string, metadata: RequestMetadata): Promise<void> {
    const session = await this.authRepository.findSessionById(sessionId);

    if (!session || session.userId !== userId) {
      throw new NotFoundError('Session not found');
    }

    await this.authRepository.revokeSession(sessionId);

    await this.auditLogRepository.create({
      actorUserId: userId,
      action: AuditAction.LOGOUT,
      entityType: AUTH_ENTITY_TYPE,
      entityId: userId,
      correlationId: metadata.correlationId,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
      beforeState: {
        sessionId,
      },
      note: 'Session revoked',
    });
  }

  async getCurrentUser(userId: string): Promise<Omit<UserAccessProfile, 'passwordHash'>> {
    const user = await this.authRepository.findUserById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('User account is not active');
    }

    return sanitizeUser(user);
  }

  async createUser(
    input: CreateUserInput,
    metadata: RequestMetadata,
  ): Promise<Omit<UserAccessProfile, 'passwordHash'>> {
    const passwordHash = await hashPassword(input.password);

    const createdUser = await this.authRepository.createUser({
      ...input,
      passwordHash,
    });

    await this.auditLogRepository.create({
      actorUserId: input.actorUserId,
      action: AuditAction.CREATE,
      entityType: AUTH_ENTITY_TYPE,
      entityId: createdUser.id,
      correlationId: metadata.correlationId,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
      afterState: {
        roleCodes: createdUser.roles.map((role) => role.code),
      },
      note: 'User created',
    });

    return sanitizeUser(createdUser);
  }

  async assignRole(
    input: AssignRoleInput,
    metadata: RequestMetadata,
  ): Promise<{ alreadyAssigned: boolean; user: Omit<UserAccessProfile, 'passwordHash'> }> {
    const assignment = await this.authRepository.assignRole(input);

    await this.auditLogRepository.create({
      actorUserId: input.actorUserId,
      action: AuditAction.UPDATE,
      entityType: AUTH_ENTITY_TYPE,
      entityId: input.userId,
      correlationId: metadata.correlationId,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
      afterState: {
        roleCode: input.roleCode,
        orgUnitId: input.orgUnitId ?? null,
        expiresAt: input.expiresAt?.toISOString() ?? null,
      },
      note: assignment.alreadyAssigned ? 'Role assignment already existed' : 'Role assigned to user',
    });

    return {
      alreadyAssigned: assignment.alreadyAssigned,
      user: sanitizeUser(assignment.user),
    };
  }
}
