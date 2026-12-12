'use client';

import type { ReactNode } from 'react';

import { Sidebar } from '../navigation/sidebar';
import { TopNavbar } from '../navigation/top-navbar';
import { CommandPanel } from './command-panel';
import { WorkspaceHeader } from './workspace-header';

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-[var(--app-bg)]">
      <CommandPanel />
      <div className="mx-auto flex min-h-screen max-w-[1800px]">
        <Sidebar />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <TopNavbar />
          <main className="min-h-0 flex-1 px-4 pb-5 pt-4 md:px-5 lg:px-6">
            <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4">
              <WorkspaceHeader />
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
