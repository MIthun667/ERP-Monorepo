'use client';

import { useEmployee } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { StatusBadge } from './status-badge';

type EmployeeProfileProps = {
  employeeId: string;
};

export function EmployeeProfile({ employeeId }: EmployeeProfileProps) {
  const { data, isLoading } = useEmployee(employeeId);

  if (isLoading || !data) {
    return <div className="text-sm text-[var(--app-muted)]">Loading employee profile...</div>;
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <DashboardCard title="Employee profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-sm text-[var(--app-muted)]">Employee</div>
            <div className="mt-1 text-base font-semibold text-[var(--app-fg)]">
              {data.firstName} {data.lastName}
            </div>
          </div>
          <div>
            <div className="text-sm text-[var(--app-muted)]">Employee number</div>
            <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">{data.employeeNumber}</div>
          </div>
          <div>
            <div className="text-sm text-[var(--app-muted)]">Work email</div>
            <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">{data.workEmail ?? 'Not set'}</div>
          </div>
          <div>
            <div className="text-sm text-[var(--app-muted)]">Phone</div>
            <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">{data.phoneNumber ?? 'Not set'}</div>
          </div>
          <div>
            <div className="text-sm text-[var(--app-muted)]">Employment status</div>
            <div className="mt-2">
              <StatusBadge status={data.employmentStatus} />
            </div>
          </div>
          <div>
            <div className="text-sm text-[var(--app-muted)]">Employment type</div>
            <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">
              {data.employmentType.replace('_', ' ')}
            </div>
          </div>
        </div>
      </DashboardCard>

      <DashboardCard title="Current assignment">
        {data.currentAssignment ? (
          <div className="space-y-3">
            <div>
              <div className="text-sm text-[var(--app-muted)]">Org unit</div>
              <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">
                {data.currentAssignment.orgUnitName}
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--app-muted)]">Position</div>
              <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">
                {data.currentAssignment.positionTitle}
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--app-muted)]">Manager</div>
              <div className="mt-1 text-sm font-medium text-[var(--app-fg)]">
                {data.currentAssignment.managerName ?? 'Not assigned'}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-[var(--app-muted)]">No active assignment found.</div>
        )}
      </DashboardCard>

      <DashboardCard className="xl:col-span-2" title="Assignment history">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
              <tr>
                <th className="px-2 py-3 font-medium">Position</th>
                <th className="px-2 py-3 font-medium">Org Unit</th>
                <th className="px-2 py-3 font-medium">Effective</th>
                <th className="px-2 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {data.assignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td className="px-2 py-3">
                    <div className="font-medium text-[var(--app-fg)]">{assignment.positionTitle}</div>
                    <div className="text-[var(--app-muted)]">{assignment.managerName ?? 'No manager'}</div>
                  </td>
                  <td className="px-2 py-3 text-[var(--app-muted)]">{assignment.orgUnitName}</td>
                  <td className="px-2 py-3 text-[var(--app-muted)]">
                    {assignment.effectiveFrom} {assignment.effectiveTo ? `to ${assignment.effectiveTo}` : 'to present'}
                  </td>
                  <td className="px-2 py-3">
                    <StatusBadge status={assignment.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashboardCard>
    </div>
  );
}
