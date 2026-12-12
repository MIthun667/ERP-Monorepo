'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { useCreatePosition, usePositions } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { FilterBar } from './filter-bar';
import { PositionFormDrawer } from './position-form-drawer';
import { StatusBadge } from './status-badge';

export function PositionsTable() {
  const [status, setStatus] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data, isLoading } = usePositions({
    status: (status || undefined) as 'ACTIVE' | 'INACTIVE' | undefined,
  });
  const createPosition = useCreatePosition();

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
            Create position
          </button>
        }
      >
        <select
          className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </FilterBar>

      <DashboardCard title="Positions" description="Organizational positions independent from employees">
        {isLoading ? (
          <div className="text-sm text-[var(--app-muted)]">Loading positions...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--app-border)] text-[11px] uppercase tracking-[0.16em] text-[var(--app-muted)]">
                <tr>
                  <th className="px-2 py-3 font-medium">Position</th>
                  <th className="px-2 py-3 font-medium">Org unit</th>
                  <th className="px-2 py-3 font-medium">Headcount</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]">
                {data?.items.map((position) => (
                  <tr key={position.id}>
                    <td className="px-2 py-3">
                      <div className="font-medium text-[var(--app-fg)]">{position.title}</div>
                      <div className="text-[var(--app-muted)]">{position.code}</div>
                    </td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{position.orgUnitName}</td>
                    <td className="px-2 py-3 text-[var(--app-muted)]">{position.headcount}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={position.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      <PositionFormDrawer
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createPosition.mutateAsync(payload);
        }}
      />
    </div>
  );
}
