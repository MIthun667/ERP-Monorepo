import { AuditAction, Prisma } from '@prisma/client';

import { HR_EVENT_TYPES } from '../constants/hr.constants.js';
import { PositionRepository } from '../repositories/position.repository.js';
import { ReferenceRepository } from '../repositories/reference.repository.js';
import type { CreatePositionInput, PositionListFilters, RequestContext } from '../types/hr.types.js';
import { ConflictError, NotFoundError } from '../utils/error.util.js';
import { HrAuditEventService } from './hr-audit-event.service.js';

export class PositionService {
  constructor(
    private readonly positionRepository: PositionRepository,
    private readonly referenceRepository: ReferenceRepository,
    private readonly auditEventService: HrAuditEventService,
  ) {}

  async list(filters: PositionListFilters) {
    return this.positionRepository.list(filters);
  }

  async create(input: CreatePositionInput, context: RequestContext) {
    const orgUnit = await this.referenceRepository.findOrgUnitById(input.orgUnitId);

    if (!orgUnit) {
      throw new NotFoundError('Org unit not found');
    }

    if (input.locationId) {
      const location = await this.referenceRepository.findLocationById(input.locationId);

      if (!location) {
        throw new NotFoundError('Location not found');
      }
    }

    if (input.parentPositionId) {
      const parentPosition = await this.positionRepository.findById(input.parentPositionId);

      if (!parentPosition) {
        throw new NotFoundError('Parent position not found');
      }
    }

    try {
      const position = await this.positionRepository.create(input, context.actorUserId);

      await this.auditEventService.record({
        auditAction: AuditAction.CREATE,
        eventType: HR_EVENT_TYPES.positionCreated,
        entityType: 'position',
        entityId: position.id,
        context,
        note: 'Position created',
        afterState: position,
        payload: {
          positionId: position.id,
          orgUnitId: position.orgUnitId,
        },
      });

      return position;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Position code already exists');
      }

      throw error;
    }
  }
}
