import type { ReactNode } from 'react';

import { HrLayoutShell } from '../../../components/hr/hr-layout-shell';

type HrLayoutProps = {
  children: ReactNode;
};

export default function HrLayout({ children }: HrLayoutProps) {
  return <HrLayoutShell>{children}</HrLayoutShell>;
}
