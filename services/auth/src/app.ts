import cookieParser from 'cookie-parser';
import express from 'express';

import { AUTH_ROUTES } from './constants/auth.constants.js';
import { AuthController } from './controllers/auth.controller.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { correlationIdMiddleware } from './middleware/correlation-id.middleware.js';
import { AuditLogRepository } from './repositories/audit-log.repository.js';
import { AuthRepository } from './repositories/auth.repository.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { AuthService } from './services/auth.service.js';

const authRepository = new AuthRepository();
const auditLogRepository = new AuditLogRepository();
const authService = new AuthService(authRepository, auditLogRepository);
const authController = new AuthController(authService);

export const app = express();

app.disable('x-powered-by');
app.use(correlationIdMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use(AUTH_ROUTES.base, createAuthRouter(authController));
app.use(notFoundHandler);
app.use(errorHandler);
