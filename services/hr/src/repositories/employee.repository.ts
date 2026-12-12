import { EmploymentStatus, EmploymentType, Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import type { CreateEmployeeInput, EmployeeListFilters, UpdateEmployeeInput } from '../types/hr.types.js';

const employeeInclude = {
  assignments: {
    where: {
      status: 'ACTIVE',
    },
    include: {
      orgUnit: true,
      position: true,
      managerEmployee: true,
      location: true,
    },
    orderBy: {
      effectiveFrom: 'desc',
    },
    take: 1,
  },
} satisfies Prisma.EmployeeInclude;

export class EmployeeRepository {
  async list(filters: EmployeeListFilters) {
    const where: Prisma.EmployeeWhereInput = {
      deletedAt: null,
      employmentStatus: filters.status as EmploymentStatus | undefined,
      ...(filters.search
        ? {
            OR: [
              { firstName: { contains: filters.search, mode: 'insensitive' } },
              { lastName: { contains: filters.search, mode: 'insensitive' } },
              { employeeNumber: { contains: filters.search, mode: 'insensitive' } },
              { workEmail: { contains: filters.search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(filters.orgUnitId
        ? {
            assignments: {
              some: {
                orgUnitId: filters.orgUnitId,
                status: 'ACTIVE',
              },
            },
          }
        : {}),
    };

    const [total, items] = await prisma.$transaction([
      prisma.employee.count({ where }),
      prisma.employee.findMany({
        where,
        include: employeeInclude,
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return { total, items };
  }

  async findById(employeeId: string) {
    return prisma.employee.findFirst({
      where: {
        id: employeeId,
        deletedAt: null,
      },
      include: {
        assignments: {
          include: {
            orgUnit: true,
            position: true,
            managerEmployee: true,
            location: true,
          },
          orderBy: {
            effectiveFrom: 'desc',
          },
        },
      },
    });
  }

  async create(input: CreateEmployeeInput, actorUserId?: string) {
    return prisma.employee.create({
      data: {
        employeeNumber: input.employeeNumber,
        firstName: input.firstName,
        lastName: input.lastName,
        preferredName: input.preferredName,
        workEmail: input.workEmail?.toLowerCase(),
        personalEmail: input.personalEmail?.toLowerCase(),
        phoneNumber: input.phoneNumber,
        employmentStatus: (input.employmentStatus ?? 'ACTIVE') as EmploymentStatus,
        employmentType: (input.employmentType ?? 'FULL_TIME') as EmploymentType,
        hireDate: input.hireDate ? new Date(input.hireDate) : undefined,
        terminationDate: input.terminationDate ? new Date(input.terminationDate) : undefined,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        createdById: actorUserId,
        updatedById: actorUserId,
      },
    });
  }

  async update(employeeId: string, input: UpdateEmployeeInput, actorUserId?: string) {
    return prisma.employee.update({
      where: {
        id: employeeId,
      },
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        preferredName: input.preferredName,
        workEmail: input.workEmail?.toLowerCase(),
        personalEmail: input.personalEmail?.toLowerCase(),
        phoneNumber: input.phoneNumber,
        employmentStatus: input.employmentStatus as EmploymentStatus | undefined,
        employmentType: input.employmentType as EmploymentType | undefined,
        hireDate: input.hireDate ? new Date(input.hireDate) : undefined,
        terminationDate: input.terminationDate ? new Date(input.terminationDate) : undefined,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        updatedById: actorUserId,
      },
    });
  }
}
