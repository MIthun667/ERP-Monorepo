import { Router } from 'express';

import { AssignmentController } from '../controllers/assignment.controller.js';
import { AttendanceController } from '../controllers/attendance.controller.js';
import { EmployeeController } from '../controllers/employee.controller.js';
import { LeaveController } from '../controllers/leave.controller.js';
import { PerformanceReviewController } from '../controllers/performance-review.controller.js';
import { PositionController } from '../controllers/position.controller.js';
import { asyncHandler } from '../utils/async-handler.util.js';
import { validate } from '../middleware/validate.middleware.js';
import { createAssignmentSchema, listAssignmentsQuerySchema } from '../validators/assignment.validators.js';
import { checkInSchema, checkOutSchema } from '../validators/attendance.validators.js';
import { uuidParamSchema } from '../validators/common.validators.js';
import {
  createEmployeeSchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
} from '../validators/employee.validators.js';
import {
  approveLeaveRequestParamsSchema,
  approveLeaveRequestSchema,
  createLeaveRequestSchema,
  listLeaveRequestsQuerySchema,
} from '../validators/leave.validators.js';
import { createPositionSchema, listPositionsQuerySchema } from '../validators/position.validators.js';

type HrControllers = {
  employeeController: EmployeeController;
  positionController: PositionController;
  assignmentController: AssignmentController;
  attendanceController: AttendanceController;
  leaveController: LeaveController;
  performanceReviewController: PerformanceReviewController;
};

export const createHrRouter = (controllers: HrControllers) => {
  const router = Router();

  router.get(
    '/employees',
    validate({ query: listEmployeesQuerySchema }),
    asyncHandler(controllers.employeeController.list),
  );
  router.get(
    '/employees/:id',
    validate({ params: uuidParamSchema }),
    asyncHandler(controllers.employeeController.getById),
  );
  router.post(
    '/employees',
    validate({ body: createEmployeeSchema }),
    asyncHandler(controllers.employeeController.create),
  );
  router.patch(
    '/employees/:id',
    validate({ params: uuidParamSchema, body: updateEmployeeSchema }),
    asyncHandler(controllers.employeeController.update),
  );

  router.get(
    '/positions',
    validate({ query: listPositionsQuerySchema }),
    asyncHandler(controllers.positionController.list),
  );
  router.post(
    '/positions',
    validate({ body: createPositionSchema }),
    asyncHandler(controllers.positionController.create),
  );

  router.get(
    '/assignments',
    validate({ query: listAssignmentsQuerySchema }),
    asyncHandler(controllers.assignmentController.list),
  );
  router.post(
    '/assignments',
    validate({ body: createAssignmentSchema }),
    asyncHandler(controllers.assignmentController.create),
  );

  router.post(
    '/attendance/checkin',
    validate({ body: checkInSchema }),
    asyncHandler(controllers.attendanceController.checkIn),
  );
  router.post(
    '/attendance/checkout',
    validate({ body: checkOutSchema }),
    asyncHandler(controllers.attendanceController.checkOut),
  );

  router.get(
    '/leave-requests',
    validate({ query: listLeaveRequestsQuerySchema }),
    asyncHandler(controllers.leaveController.list),
  );
  router.post(
    '/leave-requests',
    validate({ body: createLeaveRequestSchema }),
    asyncHandler(controllers.leaveController.create),
  );
  router.post(
    '/leave-requests/:id/approve',
    validate({ params: approveLeaveRequestParamsSchema, body: approveLeaveRequestSchema }),
    asyncHandler(controllers.leaveController.approve),
  );

  router.get(
    '/performance/reviews',
    asyncHandler(controllers.performanceReviewController.list),
  );

  return router;
};
