import type { LucideIcon } from 'lucide-react';

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  permissions: string[];
};

export type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};
