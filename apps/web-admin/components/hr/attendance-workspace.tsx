'use client';

import { useState } from 'react';

import { useAttendanceOverview, useCheckIn, useCheckOut, useEmployees } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { FilterBar } from './filter-bar';
import { StatusBadge } from './status-badge';

export function AttendanceWorkspace() {
  const [employeeId, setEmployeeId] = useState('');
  const employeesQuery = useEmployees();
  const attendanceQuery = useAttendanceOverview();
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();

  return (
    <div className="grid gap-4">
      <FilterBar
        actions={
          <>
            <button
              className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-fg)]"
              disabled={!employeeId}
              onClick={() => checkInMutation.mutate(employeeId)}
              type="button"
            >
              Check in
            </button>
            <button
              className="rounded-lg bg-[var(--app-accent)] px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={!employeeId}
              onClick={() => checkOutMutation.mutate(employeeId)}
              type="button"
            >
              Check out
            </button>
          </>
        }
      >
        <select
          className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm"
          value={employeeId}
          onChange={(event) => setEmployeeId(event.target.value)}
        >
          <option value="">Select employee</option>
          {employeesQuery.data?.items.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.firstName} {employee.lastName}
            </option>
          ))}
        </select>
      </FilterBar>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <DashboardCard title="Open attendance sessions">
          <div className="space-y-3">
            {attendanceQuery.data?.openSessions.map((item) => (
              <div key={item.id} className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-[var(--app-fg)]">{item.employeeName}</div>
                    <div className="text-sm text-[var(--app-muted)]">{item.locationName ?? 'No location'}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mt-2 text-sm text-[var(--app-muted)]">Check-in: {item.checkInAt}</div>
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard title="Recent attendance logs">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
                <tr>
                  <th className="px-2 py-3 font-medium">Employee</th>
                  <th className="px-2 py-3 font-medium">Check in</th>
                  <th className="px-2 py-3 font-medium">Check out</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]">
                {attendanceQuery.data?.recentLogs.map((item) => (
                  <tr key={item.id}>
                    <td className="px-2 py-3 text-[var(--app-fg)]">{item.employeeName}</td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{item.checkInAt}</td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{item.checkOutAt ?? 'Open'}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
