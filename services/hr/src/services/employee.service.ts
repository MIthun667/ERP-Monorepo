import { AuditAction, Prisma } from '@prisma/client';

import { HR_EVENT_TYPES } from '../constants/hr.constants.js';
import { EmployeeRepository } from '../repositories/employee.repository.js';
import { HrAuditEventService } from './hr-audit-event.service.js';
import type { CreateEmployeeInput, EmployeeListFilters, RequestContext, UpdateEmployeeInput } from '../types/hr.types.js';
import { ConflictError, NotFoundError } from '../utils/error.util.js';

export class EmployeeService {
  constructor(
    private readonly employeeRepository: EmployeeRepository,
    private readonly auditEventService: HrAuditEventService,
  ) {}

  async list(filters: EmployeeListFilters) {
    return this.employeeRepository.list(filters);
  }

  async getById(employeeId: string) {
    const employee = await this.employeeRepository.findById(employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    return employee;
  }

  async create(input: CreateEmployeeInput, context: RequestContext) {
    try {
      const employee = await this.employeeRepository.create(input, context.actorUserId);

      await this.auditEventService.record({
        auditAction: AuditAction.CREATE,
        eventType: HR_EVENT_TYPES.employeeCreated,
        entityType: 'employee',
        entityId: employee.id,
        context,
        note: 'Employee created',
        afterState: employee,
        payload: {
          employeeId: employee.id,
          employeeNumber: employee.employeeNumber,
        },
      });

      return employee;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Employee number or email already exists');
      }

      throw error;
    }
  }

  async update(employeeId: string, input: UpdateEmployeeInput, context: RequestContext) {
    const currentEmployee = await this.employeeRepository.findById(employeeId);

    if (!currentEmployee) {
      throw new NotFoundError('Employee not found');
    }

    try {
      const updatedEmployee = await this.employeeRepository.update(employeeId, input, context.actorUserId);

      await this.auditEventService.record({
        auditAction: AuditAction.UPDATE,
        eventType: HR_EVENT_TYPES.employeeUpdated,
        entityType: 'employee',
        entityId: employeeId,
        context,
        note: 'Employee updated',
        beforeState: currentEmployee,
        afterState: updatedEmployee,
        payload: {
          employeeId,
        },
      });

      return updatedEmployee;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Employee update conflicts with an existing unique value');
      }

      throw error;
    }
  }
}
