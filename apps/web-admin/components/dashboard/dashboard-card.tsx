import type { ReactNode } from 'react';

import { cn } from '../../lib/utils/cn';

type DashboardCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function DashboardCard({
  title,
  description,
  children,
  className,
}: DashboardCardProps) {
  return (
    <section
      className={cn(
        'rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-4 shadow-[0_1px_2px_rgba(15,23,32,0.04)]',
        className,
      )}
    >
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-[var(--app-fg)]">{title}</h3>
        {description ? <p className="mt-1 text-sm text-[var(--app-muted)]">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
