'use client';

import { Command, Search, X } from 'lucide-react';

import { getVisibleNavigationGroups } from '../../lib/navigation/navigation';
import { mockCurrentUser } from '../../lib/auth/mock-auth';
import { useShellStore } from '../../store/ui-shell.store';

export function CommandPanel() {
  const isOpen = useShellStore((state) => state.isCommandBarOpen);
  const toggleCommandBar = useShellStore((state) => state.toggleCommandBar);
  const groups = getVisibleNavigationGroups(mockCurrentUser.permissions);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <button
        aria-label="Close command panel overlay"
        className="fixed inset-0 z-40 bg-slate-950/35"
        onClick={toggleCommandBar}
        type="button"
      />
      <div className="fixed inset-x-0 top-16 z-50 mx-auto w-[min(42rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] shadow-[0_24px_48px_rgba(15,23,32,0.2)]">
        <div className="flex items-center gap-3 border-b border-[var(--app-border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--app-muted)]" />
          <input
            autoFocus
            className="flex-1 border-0 bg-transparent text-sm text-[var(--app-fg)] outline-none placeholder:text-[var(--app-muted)]"
            placeholder="Search pages, queues, and actions"
            type="text"
          />
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] text-[var(--app-muted)]"
            onClick={toggleCommandBar}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[24rem] overflow-y-auto p-3 app-scrollbar">
          {groups.map((group) => (
            <div key={group.title} className="mb-4">
              <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--app-muted)]">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <div
                    key={item.href}
                    className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 hover:border-[var(--app-border)] hover:bg-[var(--app-panel-muted)]"
                  >
                    <item.icon className="h-4 w-4 text-[var(--app-muted)]" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-[var(--app-fg)]">{item.title}</div>
                      <div className="text-xs text-[var(--app-muted)]">{item.href}</div>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded border border-[var(--app-border)] px-1.5 py-0.5 text-[11px] uppercase tracking-[0.14em] text-[var(--app-muted)]">
                      <Command className="h-3 w-3" />
                      Go
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
