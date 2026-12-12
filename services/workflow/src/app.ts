import express from 'express';

import { WORKFLOW_BASE_PATH } from './constants/workflow.constants.js';
import { WorkflowController } from './controllers/workflow.controller.js';
import { correlationIdMiddleware } from './middleware/correlation-id.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { AuditLogRepository } from './repositories/audit-log.repository.js';
import { SystemEventRepository } from './repositories/system-event.repository.js';
import { WorkflowRepository } from './repositories/workflow.repository.js';
import { createWorkflowRouter } from './routes/workflow.routes.js';
import { ApproverResolverService } from './services/approver-resolver.service.js';
import { TaskProgressionService } from './services/task-progression.service.js';
import { WorkflowAuditEventService } from './services/workflow-audit-event.service.js';
import { WorkflowService } from './services/workflow.service.js';

const workflowRepository = new WorkflowRepository();
const approverResolverService = new ApproverResolverService(workflowRepository);
const taskProgressionService = new TaskProgressionService(approverResolverService);
const auditLogRepository = new AuditLogRepository();
const systemEventRepository = new SystemEventRepository();
const workflowAuditEventService = new WorkflowAuditEventService(
  auditLogRepository,
  systemEventRepository,
);
const workflowService = new WorkflowService(
  workflowRepository,
  taskProgressionService,
  workflowAuditEventService,
  approverResolverService,
);
const workflowController = new WorkflowController(workflowService);

export const app = express();

app.disable('x-powered-by');
app.use(correlationIdMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(WORKFLOW_BASE_PATH, createWorkflowRouter(workflowController));
app.use(notFoundHandler);
app.use(errorHandler);
