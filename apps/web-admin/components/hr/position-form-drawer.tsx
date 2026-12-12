'use client';

import { useState } from 'react';

import { Drawer } from './drawer';

type PositionFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    code: string;
    title: string;
    orgUnitId: string;
    headcount: number;
    isActive: boolean;
  }) => Promise<void>;
};

export function PositionFormDrawer({ open, onClose, onSubmit }: PositionFormDrawerProps) {
  const [form, setForm] = useState({
    code: '',
    title: '',
    orgUnitId: 'org-hr',
    headcount: 1,
    isActive: true,
  });

  return (
    <Drawer title="Create position" description="Organizational position definition." onClose={onClose} open={open}>
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit(form);
          onClose();
        }}
      >
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Code
          <input
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.code}
            onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))}
          />
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Title
          <input
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          />
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Org unit
          <select
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            value={form.orgUnitId}
            onChange={(event) => setForm((current) => ({ ...current, orgUnitId: event.target.value }))}
          >
            <option value="org-hr">People Operations</option>
            <option value="org-support">Support Operations</option>
            <option value="org-fin">Finance</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm text-[var(--app-fg)]">
          Headcount
          <input
            className="rounded-lg border border-[var(--app-border)] bg-white px-3 py-2"
            type="number"
            min={1}
            value={form.headcount}
            onChange={(event) =>
              setForm((current) => ({ ...current, headcount: Number(event.target.value) }))
            }
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-[var(--app-fg)]">
          <input
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
            type="checkbox"
          />
          Active position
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
            Create position
          </button>
        </div>
      </form>
    </Drawer>
  );
}
