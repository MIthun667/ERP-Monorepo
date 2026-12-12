'use client';

import { useState } from 'react';

import type { EmployeeRecord, PositionRecord } from '../../types/hr';
import { Drawer } from './drawer';

type AssignmentFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  employees: EmployeeRecord[];
  positions: PositionRecord[];
  onSubmit: (payload: {
    employeeId: string;
    orgUnitId: string;
    positionId: string;
    managerEmployeeId?: string;
    effectiveFrom: string;
    effectiveTo?: string;
    isPrimary: boolean;
    note?: string;
  }) => Promise<void>;
};

export function AssignmentFormDrawer({
  open,
  onClose,
  employees,
  positions,
  onSubmit,
}: AssignmentFormDrawerProps) {
  const [form, setForm] = useState({
    employeeId: employees[0]?.id ?? '',
    positionId: positions[0]?.id ?? '',
    managerEmployeeId: '',
    effectiveFrom: new Date().toISOString().slice(0, 10),
    effectiveTo: '',
    isPrimary: true,
    note: '',
  });

  const selectedPosition = positions.find((position) => position.id === form.positionId);

  return (
    <Drawer title="Create assignment" description="Effective-dated assignment record." onClose={onClose} open={open}>
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit({
            employeeId: form.employeeId,
            positionId: form.positionId,
            orgUnitId: selectedPosition?.orgUnitId ?? 'org-hr',
            managerEmployeeId: form.managerEmployeeId || undefined,
            effectiveFrom: form.effectiveFrom,
            effectiveTo: form.effectiveTo || undefined,
            isPrimary: form.isPrimary,
            note: form.note || undefined,
          });
          onClose();
        }}
      >
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Employee
          <select
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.employeeId}
            onChange={(event) => setForm((current) => ({ ...current, employeeId: event.target.value }))}
          >
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.firstName} {employee.lastName}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Position
          <select
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.positionId}
            onChange={(event) => setForm((current) => ({ ...current, positionId: event.target.value }))}
          >
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title} · {position.orgUnitName}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Manager
          <select
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.managerEmployeeId}
            onChange={(event) =>
              setForm((current) => ({ ...current, managerEmployeeId: event.target.value }))
            }
          >
            <option value="">No manager</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.firstName} {employee.lastName}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Effective from
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              type="date"
              value={form.effectiveFrom}
              onChange={(event) =>
                setForm((current) => ({ ...current, effectiveFrom: event.target.value }))
              }
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Effective to
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              type="date"
              value={form.effectiveTo}
              onChange={(event) => setForm((current) => ({ ...current, effectiveTo: event.target.value }))}
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Note
          <textarea
            className="min-h-24 rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.note}
            onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
          />
        </label>
        <div className="flex items-center justify-end gap-2">
          <button
            className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-muted)]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button className="rounded-lg bg-[var(--app-accent)] px-3 py-2 text-sm font-medium text-white" type="submit">
            Create assignment
          </button>
        </div>
      </form>
    </Drawer>
  );
}
