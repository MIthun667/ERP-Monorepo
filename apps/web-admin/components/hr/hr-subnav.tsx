'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '../../lib/utils/cn';

const hrLinks = [
  { href: '/hr', label: 'Workspace' },
  { href: '/hr/employees', label: 'Employees' },
  { href: '/hr/org', label: 'Org' },
  { href: '/hr/positions', label: 'Positions' },
  { href: '/hr/assignments', label: 'Assignments' },
  { href: '/hr/attendance', label: 'Attendance' },
  { href: '/hr/leave', label: 'Leave' },
  { href: '/hr/performance', label: 'Performance' },
];

export function HrSubnav() {
  const pathname = usePathname();

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] px-3 py-2 app-scrollbar">
      <div className="flex min-w-max items-center gap-2">
        {hrLinks.map((link) => {
          const isActive =
            pathname === link.href || (link.href !== '/hr' && pathname.startsWith(`${link.href}/`));

          return (
            <Link
              key={link.href}
              className={cn(
                'rounded-lg border px-3 py-2 text-sm transition',
                isActive
                  ? 'border-[var(--app-border-strong)] bg-[var(--app-panel-muted)] font-medium text-[var(--app-fg)]'
                  : 'border-transparent text-[var(--app-muted)] hover:border-[var(--app-border)] hover:bg-[var(--app-panel-muted)] hover:text-[var(--app-fg)]',
              )}
              href={link.href}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
