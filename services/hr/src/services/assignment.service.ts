import { AuditAction } from '@prisma/client';

import { HR_EVENT_TYPES } from '../constants/hr.constants.js';
import { AssignmentRepository } from '../repositories/assignment.repository.js';
import { PositionRepository } from '../repositories/position.repository.js';
import { ReferenceRepository } from '../repositories/reference.repository.js';
import type { AssignmentListFilters, CreateAssignmentInput, RequestContext } from '../types/hr.types.js';
import { NotFoundError, ValidationError } from '../utils/error.util.js';
import { HrAuditEventService } from './hr-audit-event.service.js';

export class AssignmentService {
  constructor(
    private readonly assignmentRepository: AssignmentRepository,
    private readonly positionRepository: PositionRepository,
    private readonly referenceRepository: ReferenceRepository,
    private readonly auditEventService: HrAuditEventService,
  ) {}

  async list(filters: AssignmentListFilters) {
    return this.assignmentRepository.list(filters);
  }

  async create(input: CreateAssignmentInput, context: RequestContext) {
    const employee = await this.assignmentRepository.findEmployeeById(input.employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    const orgUnit = await this.referenceRepository.findOrgUnitById(input.orgUnitId);

    if (!orgUnit) {
      throw new NotFoundError('Org unit not found');
    }

    const position = await this.positionRepository.findById(input.positionId);

    if (!position) {
      throw new NotFoundError('Position not found');
    }

    if (input.managerEmployeeId) {
      const manager = await this.assignmentRepository.findEmployeeById(input.managerEmployeeId);

      if (!manager) {
        throw new NotFoundError('Manager employee not found');
      }
    }

    if (input.locationId) {
      const location = await this.referenceRepository.findLocationById(input.locationId);

      if (!location) {
        throw new NotFoundError('Location not found');
      }
    }

    if (input.effectiveTo && new Date(input.effectiveTo) < new Date(input.effectiveFrom)) {
      throw new ValidationError('effectiveTo must be on or after effectiveFrom');
    }

    const result = await this.assignmentRepository.createWithHistoryClose(input, context.actorUserId);

    await this.auditEventService.record({
      auditAction: AuditAction.CREATE,
      eventType: HR_EVENT_TYPES.assignmentCreated,
      entityType: 'employee_assignment',
      entityId: result.assignment.id,
      context,
      note: 'Employee assignment created',
      beforeState: result.closedAssignment,
      afterState: result.assignment,
      payload: {
        assignmentId: result.assignment.id,
        employeeId: result.assignment.employeeId,
        orgUnitId: result.assignment.orgUnitId,
        positionId: result.assignment.positionId,
      },
    });

    return result;
  }
}
