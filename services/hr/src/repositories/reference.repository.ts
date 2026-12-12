import { prisma } from '../lib/prisma.js';

export class ReferenceRepository {
  async findOrgUnitById(orgUnitId: string) {
    return prisma.orgUnit.findFirst({
      where: {
        id: orgUnitId,
        deletedAt: null,
      },
    });
  }

  async findLocationById(locationId: string) {
    return prisma.location.findFirst({
      where: {
        id: locationId,
        deletedAt: null,
      },
    });
  }

  async findLeaveTypeById(leaveTypeId: string) {
    return prisma.leaveType.findFirst({
      where: {
        id: leaveTypeId,
        deletedAt: null,
      },
    });
  }
}
