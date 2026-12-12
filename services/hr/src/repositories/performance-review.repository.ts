import type { PerformanceReviewRecord } from '../types/hr.types.js';

// Placeholder adapter: the schema foundation does not include a performance_reviews table yet.
export class PerformanceReviewRepository {
  async list(): Promise<PerformanceReviewRecord[]> {
    return [
      {
        id: 'review-foundation-1',
        employeeId: 'employee-001',
        employeeName: 'Daniel Rahman',
        reviewCycle: '2026 Mid-Year',
        status: 'NOT_CONFIGURED',
        dueDate: null,
        reviewerName: null,
        summary: 'Performance review storage is not yet backed by a database table.',
      },
      {
        id: 'review-foundation-2',
        employeeId: 'employee-002',
        employeeName: 'Sara Ahmed',
        reviewCycle: '2026 Mid-Year',
        status: 'NOT_CONFIGURED',
        dueDate: null,
        reviewerName: null,
        summary: 'Repository shape is ready to switch to Prisma once the table exists.',
      },
    ];
  }
}
