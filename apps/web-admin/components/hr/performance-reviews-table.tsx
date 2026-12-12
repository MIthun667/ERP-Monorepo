'use client';

import { usePerformanceReviews } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { StatusBadge } from './status-badge';

export function PerformanceReviewsTable() {
  const { data, isLoading } = usePerformanceReviews();

  return (
    <DashboardCard title="Performance reviews" description="Foundation read model">
      {isLoading ? (
        <div className="text-sm text-[var(--app-muted)]">Loading performance review records...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
              <tr>
                <th className="px-2 py-3 font-medium">Employee</th>
                <th className="px-2 py-3 font-medium">Cycle</th>
                <th className="px-2 py-3 font-medium">Reviewer</th>
                <th className="px-2 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {data?.map((review) => (
                <tr key={review.id}>
                  <td className="px-2 py-3">
                    <div className="font-medium text-[var(--app-fg)]">{review.employeeName}</div>
                    <div className="text-[var(--app-muted)]">{review.summary}</div>
                  </td>
                  <td className="px-2 py-3 text-[var(--app-muted)]">{review.reviewCycle}</td>
                  <td className="px-2 py-3 text-[var(--app-muted)]">{review.reviewerName ?? 'Not assigned'}</td>
                  <td className="px-2 py-3">
                    <StatusBadge status={review.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardCard>
  );
}
