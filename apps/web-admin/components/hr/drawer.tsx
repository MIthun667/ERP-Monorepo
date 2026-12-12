'use client';

import type { ReactNode } from 'react';
import { X } from 'lucide-react';

type DrawerProps = {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ title, description, open, onClose, children }: DrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <>
      <button className="fixed inset-0 z-40 bg-slate-950/30" onClick={onClose} type="button" />
      <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-xl flex-col border-l border-[var(--app-border)] bg-[var(--app-panel)] shadow-[0_20px_40px_rgba(15,23,32,0.2)]">
        <div className="flex items-start justify-between border-b border-[var(--app-border)] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--app-fg)]">{title}</h3>
            {description ? <p className="mt-1 text-sm text-[var(--app-muted)]">{description}</p> : null}
          </div>
          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] text-[var(--app-muted)]"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 app-scrollbar">{children}</div>
      </aside>
    </>
  );
}
