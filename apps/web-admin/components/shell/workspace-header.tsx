'use client';

import { Building2, ShieldCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { Breadcrumbs } from './breadcrumbs';
import { getNavigationItemByPath } from '../../lib/navigation/navigation';
import { mockCurrentUser } from '../../lib/auth/mock-auth';

export function WorkspaceHeader() {
  const pathname = usePathname();
  const currentItem = getNavigationItemByPath(pathname);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] px-4 py-3 shadow-[0_1px_2px_rgba(15,23,32,0.04)] sm:px-5">
      <Breadcrumbs />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--app-muted)]">
            <Building2 className="h-3.5 w-3.5" />
            Admin Workspace
          </div>
          <div className="mt-1 flex items-center gap-3">
            <h2 className="truncate text-lg font-semibold text-[var(--app-fg)]">
              {currentItem?.title ?? 'Overview'}
            </h2>
            <span className="hidden rounded-full border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-2 py-1 text-xs font-medium text-[var(--app-muted)] sm:inline-flex">
              {mockCurrentUser.roleLabel}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-2 text-xs text-[var(--app-muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--app-accent)]" />
          <span>{mockCurrentUser.permissions.length} effective permissions</span>
        </div>
      </div>
    </div>
  );
}
