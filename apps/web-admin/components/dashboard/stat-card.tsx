import type { ReactNode } from 'react';

type StatCardProps = {
  label: string;
  value: string;
  change: string;
  icon: ReactNode;
};

export function StatCard({ label, value, change, icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-4 shadow-[0_1px_2px_rgba(15,23,32,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--app-muted)]">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--app-fg)]">{value}</p>
        </div>
        <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] p-2 text-[var(--app-accent)]">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--app-muted)]">{change}</p>
    </div>
  );
}
