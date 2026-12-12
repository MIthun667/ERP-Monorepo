import { LeaveRequestStatus, Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type { CreateLeaveRequestInput, LeaveRequestListFilters } from '../types/hr.types.js';

export class LeaveRepository {
  async list(filters: LeaveRequestListFilters) {
    const where: Prisma.LeaveRequestWhereInput = {
      ...(filters.employeeId ? { employeeId: filters.employeeId } : {}),
      ...(filters.status ? { status: filters.status as LeaveRequestStatus } : {}),
    };

    const [total, items] = await prisma.$transaction([
      prisma.leaveRequest.count({ where }),
      prisma.leaveRequest.findMany({
        where,
        include: {
          employee: true,
          leaveType: true,
          approverEmployee: true,
        },
        orderBy: [{ createdAt: 'desc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items };
  }

  async findEmployee(employeeId: string) {
    return prisma.employee.findFirst({
      where: {
        id: employeeId,
        deletedAt: null,
      },
    });
  }

  async findBalance(employeeId: string, leaveTypeId: string, onDate: Date) {
    return prisma.leaveBalance.findFirst({
      where: {
        employeeId,
        leaveTypeId,
        periodStart: {
          lte: onDate,
        },
        periodEnd: {
          gte: onDate,
        },
      },
      orderBy: {
        periodEnd: 'desc',
      },
    });
  }

  async createRequest(input: CreateLeaveRequestInput, actorUserId?: string) {
    return prisma.leaveRequest.create({
      data: {
        employeeId: input.employeeId,
        leaveTypeId: input.leaveTypeId,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        totalUnits: new Prisma.Decimal(input.totalUnits),
        reason: input.reason,
        status: LeaveRequestStatus.PENDING,
        requestedAt: new Date(),
        createdById: actorUserId,
        updatedById: actorUserId,
      },
      include: {
        employee: true,
        leaveType: true,
      },
    });
  }

  async findRequestById(requestId: string) {
    return prisma.leaveRequest.findUnique({
      where: {
        id: requestId,
      },
      include: {
        employee: true,
        leaveType: true,
        approverEmployee: true,
      },
    });
  }

  async approveRequest(params: {
    requestId: string;
    approverEmployeeId?: string;
    actorUserId?: string;
  }) {
    return prisma.$transaction(async (transaction) => {
      const leaveRequest = await transaction.leaveRequest.findUnique({
        where: {
          id: params.requestId,
        },
        include: {
          leaveType: true,
        },
      });

      if (!leaveRequest) {
        return null;
      }

      const balance = await transaction.leaveBalance.findFirst({
        where: {
          employeeId: leaveRequest.employeeId,
          leaveTypeId: leaveRequest.leaveTypeId,
          periodStart: {
            lte: leaveRequest.startDate,
          },
          periodEnd: {
            gte: leaveRequest.endDate,
          },
        },
        orderBy: {
          periodEnd: 'desc',
        },
      });

      if (!balance) {
        return {
          leaveRequest,
          balance: null,
          updatedRequest: null,
        };
      }

      const totalUnits = new Prisma.Decimal(leaveRequest.totalUnits);
      const availableBalance = new Prisma.Decimal(balance.closingBalance);

      if (availableBalance.lessThan(totalUnits) && !leaveRequest.leaveType.allowNegativeBalance) {
        return {
          leaveRequest,
          balance,
          updatedRequest: null,
        };
      }

      const updatedBalance = await transaction.leaveBalance.update({
        where: {
          id: balance.id,
        },
        data: {
          usedAmount: new Prisma.Decimal(balance.usedAmount).plus(totalUnits),
          closingBalance: availableBalance.minus(totalUnits),
          updatedById: params.actorUserId,
        },
      });

      const updatedRequest = await transaction.leaveRequest.update({
        where: {
          id: params.requestId,
        },
        data: {
          status: LeaveRequestStatus.APPROVED,
          approverEmployeeId: params.approverEmployeeId,
          decidedAt: new Date(),
          updatedById: params.actorUserId,
        },
        include: {
          employee: true,
          leaveType: true,
          approverEmployee: true,
        },
      });

      return {
        leaveRequest,
        balance: updatedBalance,
        updatedRequest,
      };
    });
  }
}
