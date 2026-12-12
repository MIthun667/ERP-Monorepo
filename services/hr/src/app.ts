import express from 'express';

import { HR_BASE_PATH } from './constants/hr.constants.js';
import { AssignmentController } from './controllers/assignment.controller.js';
import { AttendanceController } from './controllers/attendance.controller.js';
import { EmployeeController } from './controllers/employee.controller.js';
import { LeaveController } from './controllers/leave.controller.js';
import { PerformanceReviewController } from './controllers/performance-review.controller.js';
import { PositionController } from './controllers/position.controller.js';
import { correlationIdMiddleware } from './middleware/correlation-id.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { requestContextMiddleware } from './middleware/request-context.middleware.js';
import { AssignmentRepository } from './repositories/assignment.repository.js';
import { AttendanceRepository } from './repositories/attendance.repository.js';
import { AuditLogRepository } from './repositories/audit-log.repository.js';
import { EmployeeRepository } from './repositories/employee.repository.js';
import { LeaveRepository } from './repositories/leave.repository.js';
import { PerformanceReviewRepository } from './repositories/performance-review.repository.js';
import { PositionRepository } from './repositories/position.repository.js';
import { ReferenceRepository } from './repositories/reference.repository.js';
import { SystemEventRepository } from './repositories/system-event.repository.js';
import { createHrRouter } from './routes/hr.routes.js';
import { AssignmentService } from './services/assignment.service.js';
import { AttendanceService } from './services/attendance.service.js';
import { EmployeeService } from './services/employee.service.js';
import { HrAuditEventService } from './services/hr-audit-event.service.js';
import { LeaveService } from './services/leave.service.js';
import { PerformanceReviewService } from './services/performance-review.service.js';
import { PositionService } from './services/position.service.js';

const auditLogRepository = new AuditLogRepository();
const systemEventRepository = new SystemEventRepository();
const referenceRepository = new ReferenceRepository();

const hrAuditEventService = new HrAuditEventService(auditLogRepository, systemEventRepository);

const employeeRepository = new EmployeeRepository();
const positionRepository = new PositionRepository();
const assignmentRepository = new AssignmentRepository();
const attendanceRepository = new AttendanceRepository();
const leaveRepository = new LeaveRepository();
const performanceReviewRepository = new PerformanceReviewRepository();

const employeeService = new EmployeeService(employeeRepository, hrAuditEventService);
const positionService = new PositionService(positionRepository, referenceRepository, hrAuditEventService);
const assignmentService = new AssignmentService(
  assignmentRepository,
  positionRepository,
  referenceRepository,
  hrAuditEventService,
);
const attendanceService = new AttendanceService(
  attendanceRepository,
  assignmentRepository,
  referenceRepository,
  hrAuditEventService,
);
const leaveService = new LeaveService(leaveRepository, referenceRepository, hrAuditEventService);
const performanceReviewService = new PerformanceReviewService(performanceReviewRepository);

const employeeController = new EmployeeController(employeeService);
const positionController = new PositionController(positionService);
const assignmentController = new AssignmentController(assignmentService);
const attendanceController = new AttendanceController(attendanceService);
const leaveController = new LeaveController(leaveService);
const performanceReviewController = new PerformanceReviewController(performanceReviewService);

export const app = express();

app.disable('x-powered-by');
app.use(correlationIdMiddleware);
app.use(requestContextMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(
  HR_BASE_PATH,
  createHrRouter({
    employeeController,
    positionController,
    assignmentController,
    attendanceController,
    leaveController,
    performanceReviewController,
  }),
);
app.use(notFoundHandler);
app.use(errorHandler);
