import type { RequestHandler } from 'express';

import { ForbiddenError, UnauthorizedError } from '../utils/error.util.js';

export const requireRoles = (...roleCodes: string[]): RequestHandler => {
  return (request, _response, next) => {
    if (!request.auth) {
      return next(new UnauthorizedError());
    }

    const hasRequiredRole = roleCodes.some((roleCode) => request.auth?.roles.includes(roleCode));

    if (!hasRequiredRole) {
      return next(new ForbiddenError('Required role is missing'));
    }

    next();
  };
};

export const requirePermissions = (...permissionCodes: string[]): RequestHandler => {
  return (request, _response, next) => {
    if (!request.auth) {
      return next(new UnauthorizedError());
    }

    const hasAllPermissions = permissionCodes.every((permissionCode) =>
      request.auth?.permissions.includes(permissionCode),
    );

    if (!hasAllPermissions) {
      return next(new ForbiddenError('Required permission is missing'));
    }

    next();
  };
};
