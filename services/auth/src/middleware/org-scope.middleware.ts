import type { Request, RequestHandler } from 'express';

import { ForbiddenError } from '../utils/error.util.js';

type OrgScopeResolver = (request: Request) => string | undefined;

export const orgScopeAccess = (resolver?: OrgScopeResolver): RequestHandler => {
  return (request, _response, next) => {
    const orgUnitId = resolver?.(request);

    if (!orgUnitId || !request.auth || request.auth.orgUnitIds.length === 0) {
      return next();
    }

    if (!request.auth.orgUnitIds.includes(orgUnitId)) {
      return next(new ForbiddenError('Requested org scope is outside the caller scope'));
    }

    next();
  };
};
