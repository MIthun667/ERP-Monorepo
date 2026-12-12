import type { ReactNode } from 'react';

import { HrSubnav } from './hr-subnav';
import { PageShell } from '../shell/page-shell';

type HrLayoutShellProps = {
  children: ReactNode;
};

export function HrLayoutShell({ children }: HrLayoutShellProps) {
  return (
    <PageShell>
      <HrSubnav />
      {children}
    </PageShell>
  );
}
