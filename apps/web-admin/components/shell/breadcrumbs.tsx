'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { buildBreadcrumbs } from '../../lib/navigation/navigation';

export function Breadcrumbs() {
  const pathname = usePathname();
  const items = buildBreadcrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm text-[var(--app-muted)]">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isLink = Boolean(item.href) && !isLast;

        return (
          <div key={`${item.href ?? item.title}-${index}`} className="flex min-w-0 items-center gap-1">
            {index > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0" /> : null}
            {!isLink ? (
              <span className="truncate font-medium text-[var(--app-fg)]">{item.title}</span>
            ) : (
              <Link className="truncate transition hover:text-[var(--app-fg)]" href={item.href}>
                {item.title}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
