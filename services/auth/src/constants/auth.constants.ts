export const AUTH_ROUTES = {
  base: '/api/v1/auth',
  login: '/login',
  refresh: '/refresh',
  logout: '/logout',
  me: '/me',
  users: '/users',
  assignRole: '/users/:id/roles',
} as const;

export const AUTH_SCHEME = 'Bearer';
export const AUTH_ENTITY_TYPE = 'user';

export const DEFAULT_ERROR_CODES = {
  unauthorized: 'UNAUTHORIZED',
  forbidden: 'FORBIDDEN',
  notFound: 'NOT_FOUND',
  conflict: 'CONFLICT',
  validation: 'VALIDATION_ERROR',
  internal: 'INTERNAL_SERVER_ERROR',
} as const;
