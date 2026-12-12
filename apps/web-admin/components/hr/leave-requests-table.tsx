'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import {
  useApproveLeaveRequest,
  useCreateLeaveRequest,
  useEmployees,
  useLeaveBalances,
  useLeaveRequests,
  useLeaveTypes,
} from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { FilterBar } from './filter-bar';
import { LeaveRequestFormDrawer } from './leave-request-form-drawer';
import { StatusBadge } from './status-badge';

export function LeaveRequestsTable() {
  const [status, setStatus] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const employeesQuery = useEmployees();
  const leaveTypesQuery = useLeaveTypes();
  const leaveBalancesQuery = useLeaveBalances();
  const leaveRequestsQuery = useLeaveRequests({
    status: status || undefined,
  });
  const createLeaveRequest = useCreateLeaveRequest();
  const approveLeaveRequest = useApproveLeaveRequest();

  return (
    <div className="grid gap-4">
      <FilterBar
        actions={
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--app-accent)] px-3 py-2 text-sm font-medium text-white"
            onClick={() => setIsCreateOpen(true)}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Create leave request
          </button>
        }
      >
        <select
          className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </FilterBar>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DashboardCard title="Leave requests" description="Submission and approval queue">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
                <tr>
                  <th className="px-2 py-3 font-medium">Employee</th>
                  <th className="px-2 py-3 font-medium">Leave type</th>
                  <th className="px-2 py-3 font-medium">Dates</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                  <th className="px-2 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]">
                {leaveRequestsQuery.data?.items.map((request) => (
                  <tr key={request.id}>
                    <td className="px-2 py-3">
                      <div className="font-medium text-[var(--app-fg)]">{request.employeeName}</div>
                      <div className="text-[var(--app-muted)]">{request.totalUnits} units</div>
                    </td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{request.leaveTypeName}</td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">
                      {request.startDate} to {request.endDate}
                    </td>
                    <td className="px-2 py-3">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="px-2 py-3">
                      {request.status === 'PENDING' ? (
                        <button
                          className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-fg)]"
                          onClick={() => approveLeaveRequest.mutate(request.id)}
                          type="button"
                        >
                          Approve
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardCard>

        <DashboardCard title="Current balances" description="Available balance snapshot">
          <div className="space-y-3">
            {leaveBalancesQuery.data?.map((balance) => (
              <div key={`${balance.employeeId}-${balance.leaveTypeId}`} className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3">
                <div className="text-sm font-medium text-[var(--app-fg)]">{balance.leaveTypeName}</div>
                <div className="mt-1 text-sm text-[var(--app-muted)]">Balance: {balance.closingBalance}</div>
              </div>
            ))}
          </div>
        </DashboardCard>
      </div>

      <LeaveRequestFormDrawer
        employees={employeesQuery.data?.items ?? []}
        leaveTypes={leaveTypesQuery.data ?? []}
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createLeaveRequest.mutateAsync(payload);
        }}
      />
    </div>
  );
}
