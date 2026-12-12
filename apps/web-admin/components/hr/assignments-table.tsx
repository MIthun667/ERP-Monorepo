'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { useAssignments, useCreateAssignment, useEmployees, usePositions } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { AssignmentFormDrawer } from './assignment-form-drawer';
import { FilterBar } from './filter-bar';
import { StatusBadge } from './status-badge';

export function AssignmentsTable() {
  const [employeeId, setEmployeeId] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const assignmentsQuery = useAssignments(employeeId || undefined);
  const employeesQuery = useEmployees();
  const positionsQuery = usePositions();
  const createAssignment = useCreateAssignment();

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
            Create assignment
          </button>
        }
      >
        <select
          className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm"
          value={employeeId}
          onChange={(event) => setEmployeeId(event.target.value)}
        >
          <option value="">All employees</option>
          {employeesQuery.data?.items.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.firstName} {employee.lastName}
            </option>
          ))}
        </select>
      </FilterBar>

      <DashboardCard title="Assignment history" description="Employee movement and transfer history">
        {assignmentsQuery.isLoading ? (
          <div className="text-sm text-[var(--app-muted)]">Loading assignments...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
                <tr>
                  <th className="px-2 py-3 font-medium">Employee</th>
                  <th className="px-2 py-3 font-medium">Position</th>
                  <th className="px-2 py-3 font-medium">Effective dates</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]">
                {assignmentsQuery.data?.items.map((assignment) => (
                  <tr key={assignment.id}>
                    <td className="px-2 py-3">
                      <div className="font-medium text-[var(--app-fg)]">{assignment.employeeName}</div>
                      <div className="text-[var(--app-muted)]">{assignment.orgUnitName}</div>
                    </td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">
                      {assignment.positionTitle}
                      <div>{assignment.managerName ?? 'No manager'}</div>
                    </td>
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
        )}
      </DashboardCard>

      <AssignmentFormDrawer
        employees={employeesQuery.data?.items ?? []}
        positions={positionsQuery.data?.items ?? []}
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createAssignment.mutateAsync(payload);
        }}
      />
    </div>
  );
}
