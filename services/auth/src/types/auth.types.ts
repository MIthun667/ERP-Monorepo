export type RequestMetadata = {
  correlationId?: string;
  ipAddress: string | null;
  userAgent: string | null;
};

export type RoleAssignment = {
  code: string;
  name: string;
  orgUnitId: string | null;
};

export type AuthContext = {
  userId: string;
  sessionId: string;
  roles: string[];
  permissions: string[];
  orgUnitIds: string[];
};

export type UserAccessProfile = {
  id: string;
  email: string | null;
  username: string | null;
  displayName: string;
  status: string;
  employeeId: string | null;
  passwordHash: string | null;
  roles: RoleAssignment[];
  permissions: string[];
};

export type AccessTokenClaims = {
  type: 'access';
  sessionId: string;
  roles: string[];
  permissions: string[];
};

export type RefreshTokenClaims = {
  type: 'refresh';
  sessionId: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  user: Omit<UserAccessProfile, 'passwordHash'>;
};

export type CreateUserInput = {
  email?: string;
  username?: string;
  password: string;
  displayName: string;
  employeeId?: string;
  roleCodes?: string[];
  actorUserId?: string;
};

export type AssignRoleInput = {
  userId: string;
  roleCode: string;
  orgUnitId?: string;
  expiresAt?: Date;
  actorUserId?: string;
};
