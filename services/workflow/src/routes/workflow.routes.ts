import { Router } from 'express';

import { WorkflowController } from '../controllers/workflow.controller.js';
import { requestAuthMiddleware } from '../middleware/request-auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/async-handler.util.js';
import { uuidParamSchema } from '../validators/common.validators.js';
import {
  createDefinitionSchema,
  listDefinitionsQuerySchema,
  myTasksQuerySchema,
  taskActionSchema,
} from '../validators/workflow.validators.js';

export const createWorkflowRouter = (workflowController: WorkflowController) => {
  const router = Router();

  router.use(requestAuthMiddleware);

  router.get(
    '/definitions',
    validate({ query: listDefinitionsQuerySchema }),
    asyncHandler(workflowController.listDefinitions),
  );
  router.post(
    '/definitions',
    validate({ body: createDefinitionSchema }),
    asyncHandler(workflowController.createDefinition),
  );
  router.get('/tasks/my', validate({ query: myTasksQuerySchema }), asyncHandler(workflowController.getMyTasks));
  router.get(
    '/instances/:id',
    validate({ params: uuidParamSchema }),
    asyncHandler(workflowController.getInstance),
  );
  router.post(
    '/tasks/:id/act',
    validate({ params: uuidParamSchema, body: taskActionSchema }),
    asyncHandler(workflowController.actOnTask),
  );

  return router;
};
