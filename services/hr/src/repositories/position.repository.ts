import { Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type { CreatePositionInput, PositionListFilters } from '../types/hr.types.js';

export class PositionRepository {
  async list(filters: PositionListFilters) {
    const where: Prisma.PositionWhereInput = {
      deletedAt: null,
      ...(filters.orgUnitId ? { orgUnitId: filters.orgUnitId } : {}),
      ...(filters.status
        ? {
            isActive: filters.status === 'ACTIVE',
          }
        : {}),
    };

    const [total, items] = await prisma.$transaction([
      prisma.position.count({ where }),
      prisma.position.findMany({
        where,
        include: {
          orgUnit: true,
          location: true,
        },
        orderBy: [{ title: 'asc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items };
  }

  async create(input: CreatePositionInput, actorUserId?: string) {
    return prisma.position.create({
      data: {
        code: input.code,
        title: input.title,
        orgUnitId: input.orgUnitId,
        locationId: input.locationId,
        parentPositionId: input.parentPositionId,
        isActive: input.isActive ?? true,
        headcount: input.headcount ?? 1,
        createdById: actorUserId,
        updatedById: actorUserId,
      },
      include: {
        orgUnit: true,
        location: true,
      },
    });
  }

  async findById(positionId: string) {
    return prisma.position.findFirst({
      where: {
        id: positionId,
        deletedAt: null,
      },
    });
  }
}
