import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] px-4 py-4 shadow-[0_1px_2px_rgba(15,23,32,0.04)] sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--app-fg)]">{title}</h1>
          {description ? (
            <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--app-muted)]">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
