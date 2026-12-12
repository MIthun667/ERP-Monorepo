'use client';

import { Bell, ChevronDown, Command, Search, Settings } from 'lucide-react';
import { useState } from 'react';

import { useMockAuth } from '../../hooks/use-mock-auth';
import { mockNotifications } from '../../lib/auth/mock-auth';
import { cn } from '../../lib/utils/cn';
import { useShellStore } from '../../store/ui-shell.store';

export function TopNavbar() {
  const { user } = useMockAuth();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const toggleCommandBar = useShellStore((state) => state.toggleCommandBar);

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--app-border)] bg-[rgba(244,246,248,0.92)] backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-3 px-4 lg:px-6">
        <button
          className="hidden items-center gap-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-2 text-sm text-[var(--app-muted)] shadow-sm transition hover:text-[var(--app-fg)] md:flex md:min-w-[18rem] lg:min-w-[24rem]"
          onClick={toggleCommandBar}
          type="button"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search modules, pages, actions</span>
          <span className="inline-flex items-center gap-1 rounded border border-[var(--app-border)] px-1.5 py-0.5 text-[11px] uppercase tracking-[0.14em]">
            <Command className="h-3 w-3" />
            K
          </span>
        </button>

        <button
          className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-2 text-sm text-[var(--app-muted)] shadow-sm transition hover:text-[var(--app-fg)] md:hidden"
          onClick={toggleCommandBar}
          type="button"
        >
          <Search className="h-4 w-4" />
          <span className="truncate">Search</span>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden rounded-full border border-[var(--app-border)] bg-[var(--app-panel)] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--app-muted)] md:inline-flex">
            Local
          </span>

          <div className="relative">
            <button
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-lg border bg-[var(--app-panel)] shadow-sm transition',
                isNotificationsOpen
                  ? 'border-[var(--app-border-strong)] text-[var(--app-fg)]'
                  : 'border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-fg)]',
              )}
              onClick={() => {
                setIsNotificationsOpen((value) => !value);
                setIsProfileOpen(false);
              }}
              type="button"
            >
              <Bell className="h-4 w-4" />
            </button>

            {isNotificationsOpen ? (
              <div className="absolute right-0 mt-2 w-[20rem] rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-2 shadow-[0_12px_32px_rgba(15,23,32,0.12)]">
                <div className="flex items-center justify-between px-2 py-2">
                  <div className="text-sm font-semibold text-[var(--app-fg)]">Notifications</div>
                  <span className="text-xs text-[var(--app-muted)]">{mockNotifications.length} items</span>
                </div>
                <div className="space-y-1">
                  {mockNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="rounded-lg border border-transparent px-3 py-2 hover:border-[var(--app-border)] hover:bg-[var(--app-panel-muted)]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[var(--app-fg)]">{notification.title}</p>
                        <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--app-muted)]">
                          {notification.time}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-5 text-[var(--app-muted)]">
                        {notification.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              className={cn(
                'inline-flex items-center gap-3 rounded-lg border bg-[var(--app-panel)] px-2.5 py-2 shadow-sm transition',
                isProfileOpen
                  ? 'border-[var(--app-border-strong)] text-[var(--app-fg)]'
                  : 'border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-fg)]',
              )}
              onClick={() => {
                setIsProfileOpen((value) => !value);
                setIsNotificationsOpen(false);
              }}
              type="button"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--app-accent-soft)] text-sm font-semibold text-[var(--app-accent)]">
                {user.initials}
              </div>
              <div className="hidden min-w-0 text-left lg:block">
                <div className="truncate text-sm font-medium text-[var(--app-fg)]">
                  {user.displayName}
                </div>
                <div className="truncate text-xs text-[var(--app-muted)]">{user.roleLabel}</div>
              </div>
              <ChevronDown className="hidden h-4 w-4 lg:block" />
            </button>

            {isProfileOpen ? (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-2 shadow-[0_12px_32px_rgba(15,23,32,0.12)]">
                <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] p-3">
                  <div className="text-sm font-semibold text-[var(--app-fg)]">{user.displayName}</div>
                  <div className="mt-1 text-sm text-[var(--app-muted)]">{user.email}</div>
                  <div className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--app-muted)]">
                    {user.roleLabel}
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--app-muted)] hover:bg-[var(--app-panel-muted)] hover:text-[var(--app-fg)]"
                    type="button"
                  >
                    <Settings className="h-4 w-4" />
                    Preferences
                  </button>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--app-muted)] hover:bg-[var(--app-panel-muted)] hover:text-[var(--app-fg)]"
                    type="button"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
