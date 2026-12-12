import { AssignmentStatus, Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type { AssignmentListFilters, CreateAssignmentInput } from '../types/hr.types.js';

export class AssignmentRepository {
  async list(filters: AssignmentListFilters) {
    const where: Prisma.EmployeeAssignmentWhereInput = {
      ...(filters.employeeId ? { employeeId: filters.employeeId } : {}),
    };

    const [total, items] = await prisma.$transaction([
      prisma.employeeAssignment.count({ where }),
      prisma.employeeAssignment.findMany({
        where,
        include: {
          employee: true,
          orgUnit: true,
          position: true,
          managerEmployee: true,
          location: true,
        },
        orderBy: [{ effectiveFrom: 'desc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items };
  }

  async findEmployeeById(employeeId: string) {
    return prisma.employee.findFirst({
      where: {
        id: employeeId,
        deletedAt: null,
      },
    });
  }

  async findActivePrimaryAssignment(employeeId: string) {
    return prisma.employeeAssignment.findFirst({
      where: {
        employeeId,
        isPrimary: true,
        status: AssignmentStatus.ACTIVE,
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: new Date() } }],
      },
      orderBy: {
        effectiveFrom: 'desc',
      },
    });
  }

  async createWithHistoryClose(input: CreateAssignmentInput, actorUserId?: string) {
    return prisma.$transaction(async (transaction) => {
      let closedAssignment = null;

      if ((input.isPrimary ?? true) && (input.status ?? 'ACTIVE') === 'ACTIVE') {
        const currentPrimary = await transaction.employeeAssignment.findFirst({
          where: {
            employeeId: input.employeeId,
            isPrimary: true,
            status: AssignmentStatus.ACTIVE,
            OR: [{ effectiveTo: null }, { effectiveTo: { gte: new Date(input.effectiveFrom) } }],
          },
          orderBy: {
            effectiveFrom: 'desc',
          },
        });

        if (currentPrimary) {
          const previousEndDate = new Date(input.effectiveFrom);
          previousEndDate.setDate(previousEndDate.getDate() - 1);

          closedAssignment = await transaction.employeeAssignment.update({
            where: {
              id: currentPrimary.id,
            },
            data: {
              effectiveTo: previousEndDate,
              status: AssignmentStatus.ENDED,
              updatedById: actorUserId,
            },
          });
        }
      }

      const assignment = await transaction.employeeAssignment.create({
        data: {
          employeeId: input.employeeId,
          orgUnitId: input.orgUnitId,
          positionId: input.positionId,
          managerEmployeeId: input.managerEmployeeId,
          locationId: input.locationId,
          status: (input.status ?? 'ACTIVE') as AssignmentStatus,
          isPrimary: input.isPrimary ?? true,
          effectiveFrom: new Date(input.effectiveFrom),
          effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : undefined,
          note: input.note,
          createdById: actorUserId,
          updatedById: actorUserId,
        },
        include: {
          employee: true,
          orgUnit: true,
          position: true,
          managerEmployee: true,
          location: true,
        },
      });

      return {
        closedAssignment,
        assignment,
      };
    });
  }
}
