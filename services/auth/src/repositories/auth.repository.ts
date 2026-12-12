import { Prisma, SessionStatus, UserStatus } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type { AssignRoleInput, CreateUserInput, RoleAssignment, UserAccessProfile } from '../types/auth.types.js';
import { ConflictError, NotFoundError } from '../utils/error.util.js';

const userAccessInclude = {
  userRoles: {
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.UserInclude;

type UserWithAccess = Prisma.UserGetPayload<{
  include: typeof userAccessInclude;
}>;

type SessionWithUser = Prisma.SessionGetPayload<{
  include: {
    user: {
      include: typeof userAccessInclude;
    };
  };
}>;

const normalizeUserAccessProfile = (user: UserWithAccess): UserAccessProfile => {
  const activeUserRoles = user.userRoles.filter(
    (userRole) => !userRole.expiresAt || userRole.expiresAt > new Date(),
  );

  const roles: RoleAssignment[] = activeUserRoles.map((userRole) => ({
    code: userRole.role.code,
    name: userRole.role.name,
    orgUnitId: userRole.orgUnitId,
  }));

  const permissions = Array.from(
    new Set(
      activeUserRoles.flatMap((userRole) =>
        userRole.role.permissions.map((rolePermission) => rolePermission.permission.code),
      ),
    ),
  ).sort();

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    status: user.status,
    employeeId: user.employeeId,
    passwordHash: user.passwordHash,
    roles,
    permissions,
  };
};

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw new ConflictError('A record with the same unique value already exists');
  }

  throw error;
};

export class AuthRepository {
  async findUserByIdentifier(identifier: string): Promise<UserAccessProfile | null> {
    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
      },
      include: userAccessInclude,
    });

    return user ? normalizeUserAccessProfile(user) : null;
  }

  async findUserById(userId: string): Promise<UserAccessProfile | null> {
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
      include: userAccessInclude,
    });

    return user ? normalizeUserAccessProfile(user) : null;
  }

  async createSession(params: {
    sessionId: string;
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    ipAddress: string | null;
    userAgent: string | null;
  }) {
    return prisma.session.create({
      data: {
        id: params.sessionId,
        userId: params.userId,
        refreshTokenHash: params.refreshTokenHash,
        expiresAt: params.expiresAt,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        status: SessionStatus.ACTIVE,
        lastSeenAt: new Date(),
      },
    });
  }

  async findSessionById(sessionId: string): Promise<SessionWithUser | null> {
    return prisma.session.findUnique({
      where: {
        id: sessionId,
      },
      include: {
        user: {
          include: userAccessInclude,
        },
      },
    });
  }

  async rotateSessionRefreshToken(params: {
    sessionId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    ipAddress: string | null;
    userAgent: string | null;
  }) {
    return prisma.session.update({
      where: {
        id: params.sessionId,
      },
      data: {
        refreshTokenHash: params.refreshTokenHash,
        expiresAt: params.expiresAt,
        lastSeenAt: new Date(),
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        status: SessionStatus.ACTIVE,
        revokedAt: null,
      },
    });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await prisma.session.update({
      where: {
        id: sessionId,
      },
      data: {
        status: SessionStatus.REVOKED,
        revokedAt: new Date(),
      },
    });
  }

  async createUser(params: CreateUserInput & { passwordHash: string }): Promise<UserAccessProfile> {
    try {
      const roleCodes = Array.from(new Set(params.roleCodes ?? []));
      const roles = roleCodes.length
        ? await prisma.role.findMany({
            where: {
              code: {
                in: roleCodes,
              },
              deletedAt: null,
            },
          })
        : [];

      if (roles.length !== roleCodes.length) {
        throw new NotFoundError('One or more roles were not found');
      }

      const user = await prisma.user.create({
        data: {
          email: params.email?.toLowerCase(),
          username: params.username,
          passwordHash: params.passwordHash,
          displayName: params.displayName,
          status: UserStatus.ACTIVE,
          employeeId: params.employeeId,
          createdById: params.actorUserId,
          updatedById: params.actorUserId,
          userRoles: roleCodes.length
            ? {
                create: roles.map((role) => ({
                  roleId: role.id,
                  createdById: params.actorUserId,
                  updatedById: params.actorUserId,
                })),
              }
            : undefined,
        },
        include: userAccessInclude,
      });

      return normalizeUserAccessProfile(user);
    } catch (error) {
      handlePrismaError(error);
    }
  }

  async assignRole(params: AssignRoleInput): Promise<{ alreadyAssigned: boolean; user: UserAccessProfile }> {
    const user = await prisma.user.findFirst({
      where: {
        id: params.userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const role = await prisma.role.findFirst({
      where: {
        code: params.roleCode,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    const existing = await prisma.userRole.findFirst({
      where: {
        userId: params.userId,
        roleId: role.id,
        orgUnitId: params.orgUnitId ?? null,
      },
    });

    if (!existing) {
      try {
        await prisma.userRole.create({
          data: {
            userId: params.userId,
            roleId: role.id,
            orgUnitId: params.orgUnitId,
            expiresAt: params.expiresAt,
            createdById: params.actorUserId,
            updatedById: params.actorUserId,
          },
        });
      } catch (error) {
        handlePrismaError(error);
      }
    }

    const updatedUser = await this.findUserById(params.userId);

    if (!updatedUser) {
      throw new NotFoundError('User not found after role assignment');
    }

    return {
      alreadyAssigned: Boolean(existing),
      user: updatedUser,
    };
  }
}
