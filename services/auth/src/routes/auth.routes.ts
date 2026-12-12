import { Router } from 'express';

import { AUTH_PERMISSIONS } from '../constants/permission.constants.js';
import { AuthController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { orgScopeAccess } from '../middleware/org-scope.middleware.js';
import { requirePermissions } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/async-handler.util.js';
import {
  assignRoleParamsSchema,
  assignRoleSchema,
  createUserSchema,
  loginSchema,
  logoutSchema,
  refreshSchema,
} from '../validators/auth.validators.js';

export const createAuthRouter = (authController: AuthController): Router => {
  const router = Router();

  router.post('/login', validate({ body: loginSchema }), asyncHandler(authController.login));
  router.post('/refresh', validate({ body: refreshSchema }), asyncHandler(authController.refresh));
  router.post('/logout', requireAuth, validate({ body: logoutSchema }), asyncHandler(authController.logout));
  router.get('/me', requireAuth, asyncHandler(authController.me));
  router.post(
    '/users',
    requireAuth,
    requirePermissions(AUTH_PERMISSIONS.usersCreate),
    validate({ body: createUserSchema }),
    asyncHandler(authController.createUser),
  );
  router.post(
    '/users/:id/roles',
    requireAuth,
    requirePermissions(AUTH_PERMISSIONS.usersAssignRole),
    validate({ params: assignRoleParamsSchema, body: assignRoleSchema }),
    orgScopeAccess((request) => request.body.orgUnitId),
    asyncHandler(authController.assignRole),
  );

  return router;
};
