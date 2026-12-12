'use client';

import { useState } from 'react';

import type { EmployeeRecord, LeaveTypeRecord } from '../../types/hr';
import { Drawer } from './drawer';

type LeaveRequestFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  employees: EmployeeRecord[];
  leaveTypes: LeaveTypeRecord[];
  onSubmit: (payload: {
    employeeId: string;
    leaveTypeId: string;
    startDate: string;
    endDate: string;
    totalUnits: string;
    reason?: string;
  }) => Promise<void>;
};

export function LeaveRequestFormDrawer({
  open,
  onClose,
  employees,
  leaveTypes,
  onSubmit,
}: LeaveRequestFormDrawerProps) {
  const [form, setForm] = useState({
    employeeId: employees[0]?.id ?? '',
    leaveTypeId: leaveTypes[0]?.id ?? '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    totalUnits: '1.00',
    reason: '',
  });

  return (
    <Drawer title="Create leave request" description="Submit a leave request record." onClose={onClose} open={open}>
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit({
            ...form,
            reason: form.reason || undefined,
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
          Leave type
          <select
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.leaveTypeId}
            onChange={(event) => setForm((current) => ({ ...current, leaveTypeId: event.target.value }))}
          >
            {leaveTypes.map((leaveType) => (
              <option key={leaveType.id} value={leaveType.id}>
                {leaveType.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Start date
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              type="date"
              value={form.startDate}
              onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            End date
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              type="date"
              value={form.endDate}
              onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))}
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Total units
          <input
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.totalUnits}
            onChange={(event) => setForm((current) => ({ ...current, totalUnits: event.target.value }))}
          />
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Reason
          <textarea
            className="min-h-24 rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.reason}
            onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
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
            Submit request
          </button>
        </div>
      </form>
    </Drawer>
  );
}
