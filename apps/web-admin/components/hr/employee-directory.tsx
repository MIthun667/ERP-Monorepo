'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Plus, SquarePen } from 'lucide-react';

import { useCreateEmployee, useEmployees, useUpdateEmployee } from '../../lib/hr/hooks';
import { FilterBar } from './filter-bar';
import { EmployeeFormDrawer } from './employee-form-drawer';
import { StatusBadge } from './status-badge';
import { DashboardCard } from '../dashboard/dashboard-card';

export function EmployeeDirectory() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);

  const { data, isLoading } = useEmployees({
    search: search || undefined,
    status: status || undefined,
  });
  const createEmployee = useCreateEmployee();

  const editingEmployee = useMemo(
    () => data?.items.find((employee) => employee.id === editingEmployeeId),
    [data?.items, editingEmployeeId],
  );
  const updateEmployee = useUpdateEmployee(editingEmployee?.id ?? '');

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
            Create employee
          </button>
        }
      >
        <input
          className="w-full rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm sm:max-w-sm"
          placeholder="Search employee, email, number"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On leave</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="TERMINATED">Terminated</option>
        </select>
      </FilterBar>

      <DashboardCard title="Employee directory" description="Core people records and active assignment snapshot">
        {isLoading ? (
          <div className="text-sm text-[var(--app-muted)]">Loading employees...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
                <tr>
                  <th className="px-2 py-3 font-medium">Employee</th>
                  <th className="px-2 py-3 font-medium">Org Unit</th>
                  <th className="px-2 py-3 font-medium">Position</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                  <th className="px-2 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]">
                {data?.items.map((employee) => (
                  <tr key={employee.id}>
                    <td className="px-2 py-3 align-top">
                      <div className="font-medium text-[var(--app-fg)]">
                        {employee.firstName} {employee.lastName}
                      </div>
                      <div className="text-[var(--app-muted)]">{employee.employeeNumber}</div>
                      <div className="text-[var(--app-muted)]">{employee.workEmail}</div>
                    </td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{employee.orgUnitName ?? 'Unassigned'}</td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{employee.positionTitle ?? 'Unassigned'}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={employee.employmentStatus} />
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-fg)]"
                          href={`/hr/employees/${employee.id}`}
                        >
                          View
                        </Link>
                        <button
                          className="inline-flex items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-fg)]"
                          onClick={() => setEditingEmployeeId(employee.id)}
                          type="button"
                        >
                          <SquarePen className="h-4 w-4" />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      <EmployeeFormDrawer
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createEmployee.mutateAsync({
            ...payload,
            employeeNumber: payload.employeeNumber ?? `E-${Date.now()}`,
          });
        }}
      />

      {editingEmployee ? (
        <EmployeeFormDrawer
          initialValue={editingEmployee}
          key={editingEmployee.id}
          open={Boolean(editingEmployee)}
          onClose={() => setEditingEmployeeId(null)}
          onSubmit={async (payload) => {
            await updateEmployee.mutateAsync(payload);
          }}
        />
      ) : null}
    </div>
  );
}
