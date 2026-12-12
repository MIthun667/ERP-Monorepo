'use client';

import { useState } from 'react';

import type { EmployeeRecord } from '../../types/hr';
import { Drawer } from './drawer';

type EmployeeFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    employeeNumber?: string;
    firstName: string;
    lastName: string;
    workEmail?: string;
    phoneNumber?: string;
    employmentStatus: string;
    employmentType: string;
  }) => Promise<void>;
  initialValue?: EmployeeRecord;
};

export function EmployeeFormDrawer({
  open,
  onClose,
  onSubmit,
  initialValue,
}: EmployeeFormDrawerProps) {
  const [form, setForm] = useState({
    employeeNumber: initialValue?.employeeNumber ?? '',
    firstName: initialValue?.firstName ?? '',
    lastName: initialValue?.lastName ?? '',
    workEmail: initialValue?.workEmail ?? '',
    phoneNumber: initialValue?.phoneNumber ?? '',
    employmentStatus: initialValue?.employmentStatus ?? 'ACTIVE',
    employmentType: initialValue?.employmentType ?? 'FULL_TIME',
  });

  return (
    <Drawer
      title={initialValue ? 'Edit employee' : 'Create employee'}
      description="Core employee profile information."
      onClose={onClose}
      open={open}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit(form);
          onClose();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {!initialValue ? (
            <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
              Employee number
              <input
                className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
                value={form.employeeNumber}
                onChange={(event) => setForm((current) => ({ ...current, employeeNumber: event.target.value }))}
              />
            </label>
          ) : null}
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            First name
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.firstName}
              onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Last name
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.lastName}
              onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Work email
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.workEmail}
              onChange={(event) => setForm((current) => ({ ...current, workEmail: event.target.value }))}
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Phone
            <input
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.phoneNumber}
              onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
            />
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Status
            <select
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.employmentStatus}
              onChange={(event) =>
                setForm((current) => ({ ...current, employmentStatus: event.target.value }))
              }
            >
              {['ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED', 'DRAFT'].map((status) => (
                <option key={status} value={status}>
                  {status.replace('_', ' ')}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
            Employment type
            <select
              className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
              value={form.employmentType}
              onChange={(event) =>
                setForm((current) => ({ ...current, employmentType: event.target.value }))
              }
            >
              {['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN', 'TEMPORARY'].map((type) => (
                <option key={type} value={type}>
                  {type.replace('_', ' ')}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-sm text-[var(--app-muted)]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-[var(--app-accent)] px-3 py-2 text-sm font-medium text-white"
            type="submit"
          >
            {initialValue ? 'Save changes' : 'Create employee'}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
