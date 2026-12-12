'use client';

import Link from 'next/link';
import { ChevronLeft, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { useMockAuth } from '../../hooks/use-mock-auth';
import { getVisibleNavigationGroups } from '../../lib/navigation/navigation';
import { cn } from '../../lib/utils/cn';
import { useShellStore } from '../../store/ui-shell.store';

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useMockAuth();
  const isMobileOpen = useShellStore((state) => state.isMobileSidebarOpen);
  const isDesktopCollapsed = useShellStore((state) => state.isDesktopSidebarCollapsed);
  const closeMobileSidebar = useShellStore((state) => state.closeMobileSidebar);
  const toggleDesktopSidebar = useShellStore((state) => state.toggleDesktopSidebar);
  const openMobileSidebar = useShellStore((state) => state.openMobileSidebar);

  const groups = getVisibleNavigationGroups(user.permissions);

  return (
    <>
      <button
        className="fixed left-4 top-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-panel)] text-[var(--app-fg)] shadow-sm lg:hidden"
        onClick={openMobileSidebar}
        type="button"
      >
        <Menu className="h-4 w-4" />
      </button>

      {isMobileOpen ? (
        <button
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden"
          onClick={closeMobileSidebar}
          type="button"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-[var(--sidebar-width)] flex-col border-r border-[var(--app-border)] bg-[#f7f9fb] transition-transform duration-200 lg:sticky lg:z-20',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          isDesktopCollapsed ? 'lg:w-[var(--sidebar-collapsed-width)]' : 'lg:w-[var(--sidebar-width)]',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--app-border)] px-4">
          <div className={cn('min-w-0', isDesktopCollapsed && 'lg:hidden')}>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--app-muted)]">
              ERP Platform
            </div>
            <div className="truncate text-sm font-semibold text-[var(--app-fg)]">Admin Console</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-panel)] text-[var(--app-muted)] hover:text-[var(--app-fg)] lg:hidden"
              onClick={closeMobileSidebar}
              type="button"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-panel)] text-[var(--app-muted)] hover:text-[var(--app-fg)] lg:inline-flex"
              onClick={toggleDesktopSidebar}
              type="button"
            >
              {isDesktopCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 app-scrollbar">
          <div
            className={cn(
              'mb-4 rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-3',
              isDesktopCollapsed && 'lg:px-2 lg:py-3',
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--app-accent-soft)] text-sm font-semibold text-[var(--app-accent)]">
                {user.initials}
              </div>
              <div className={cn('min-w-0', isDesktopCollapsed && 'lg:hidden')}>
                <div className="truncate text-sm font-semibold text-[var(--app-fg)]">
                  {user.displayName}
                </div>
                <div className="truncate text-xs text-[var(--app-muted)]">{user.roleLabel}</div>
              </div>
            </div>
          </div>

          <nav className="space-y-4">
            {groups.map((group) => (
              <div key={group.title}>
                <div
                  className={cn(
                    'mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--app-muted)]',
                    isDesktopCollapsed && 'lg:hidden',
                  )}
                >
                  {group.title}
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== '/overview' && pathname.startsWith(`${item.href}/`));

                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        className={cn(
                          'flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition',
                          isActive
                            ? 'border-[var(--app-border-strong)] bg-[var(--app-panel)] font-medium text-[var(--app-fg)] shadow-[0_1px_2px_rgba(15,23,32,0.04)]'
                            : 'border-transparent text-[var(--app-muted)] hover:border-[var(--app-border)] hover:bg-[var(--app-panel)] hover:text-[var(--app-fg)]',
                          isDesktopCollapsed && 'lg:justify-center lg:px-0',
                        )}
                        href={item.href}
                        onClick={closeMobileSidebar}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className={cn('truncate', isDesktopCollapsed && 'lg:hidden')}>
                          {item.title}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
