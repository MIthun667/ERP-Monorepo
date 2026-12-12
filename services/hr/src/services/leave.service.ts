import { AuditAction } from '@prisma/client';

import { HR_EVENT_TYPES } from '../constants/hr.constants.js';
import { LeaveRepository } from '../repositories/leave.repository.js';
import { ReferenceRepository } from '../repositories/reference.repository.js';
import type {
  ApproveLeaveRequestInput,
  CreateLeaveRequestInput,
  LeaveRequestListFilters,
  RequestContext,
} from '../types/hr.types.js';
import { NotFoundError, ValidationError } from '../utils/error.util.js';
import { toDate } from '../utils/date.util.js';
import { HrAuditEventService } from './hr-audit-event.service.js';

export class LeaveService {
  constructor(
    private readonly leaveRepository: LeaveRepository,
    private readonly referenceRepository: ReferenceRepository,
    private readonly auditEventService: HrAuditEventService,
  ) {}

  async list(filters: LeaveRequestListFilters) {
    return this.leaveRepository.list(filters);
  }

  async create(input: CreateLeaveRequestInput, context: RequestContext) {
    const employee = await this.leaveRepository.findEmployee(input.employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    const leaveType = await this.referenceRepository.findLeaveTypeById(input.leaveTypeId);

    if (!leaveType) {
      throw new NotFoundError('Leave type not found');
    }

    const startDate = toDate(input.startDate);
    const endDate = toDate(input.endDate);

    if (endDate < startDate) {
      throw new ValidationError('Leave end date must be on or after start date');
    }

    const balance = await this.leaveRepository.findBalance(input.employeeId, input.leaveTypeId, startDate);

    if (!balance) {
      throw new ValidationError('No leave balance found for the requested period');
    }

    const request = await this.leaveRepository.createRequest(input, context.actorUserId);

    await this.auditEventService.record({
      auditAction: AuditAction.CREATE,
      eventType: HR_EVENT_TYPES.leaveRequestSubmitted,
      entityType: 'leave_request',
      entityId: request.id,
      context,
      note: 'Leave request submitted',
      afterState: request,
      payload: {
        leaveRequestId: request.id,
        employeeId: request.employeeId,
      },
    });

    return request;
  }

  async approve(input: ApproveLeaveRequestInput, context: RequestContext) {
    const existingRequest = await this.leaveRepository.findRequestById(input.id);

    if (!existingRequest) {
      throw new NotFoundError('Leave request not found');
    }

    const result = await this.leaveRepository.approveRequest({
      requestId: input.id,
      approverEmployeeId: input.approverEmployeeId,
      actorUserId: context.actorUserId,
    });

    if (!result) {
      throw new NotFoundError('Leave request not found');
    }

    if (!result.balance) {
      throw new ValidationError('No leave balance available to approve this request');
    }

    if (!result.updatedRequest) {
      throw new ValidationError('Leave balance is insufficient for approval');
    }

    await this.auditEventService.record({
      auditAction: AuditAction.APPROVE,
      eventType: HR_EVENT_TYPES.leaveRequestApproved,
      entityType: 'leave_request',
      entityId: input.id,
      context,
      note: 'Leave request approved',
      beforeState: existingRequest,
      afterState: result.updatedRequest,
      payload: {
        leaveRequestId: result.updatedRequest.id,
        employeeId: result.updatedRequest.employeeId,
      },
    });

    return result.updatedRequest;
  }
}
