import {
  Bot,
  BriefcaseBusiness,
  CircleDollarSign,
  Home,
  Settings,
  ShieldCheck,
  Ticket,
  Workflow,
} from 'lucide-react';

import { NAV_PERMISSIONS } from '../auth/permissions';
import type { NavigationGroup, NavigationItem } from '../../types/navigation';

export const navigationGroups: NavigationGroup[] = [
  {
    title: 'Overview',
    items: [
      {
        title: 'Overview',
        href: '/overview',
        icon: Home,
        permissions: [NAV_PERMISSIONS.overviewRead],
      },
    ],
  },
  {
    title: 'Operations',
    items: [
      {
        title: 'HR & People Operations',
        href: '/hr',
        icon: BriefcaseBusiness,
        permissions: [NAV_PERMISSIONS.hrRead],
      },
      {
        title: 'Finance & Accounts',
        href: '/finance',
        icon: CircleDollarSign,
        permissions: [NAV_PERMISSIONS.financeRead],
      },
      {
        title: 'Support & Operations',
        href: '/support',
        icon: Ticket,
        permissions: [NAV_PERMISSIONS.supportRead],
      },
      {
        title: 'Workflow',
        href: '/workflow',
        icon: Workflow,
        permissions: [NAV_PERMISSIONS.workflowRead],
      },
      {
        title: 'AI Automation',
        href: '/ai',
        icon: Bot,
        permissions: [NAV_PERMISSIONS.aiRead],
      },
    ],
  },
  {
    title: 'Administration',
    items: [
      {
        title: 'Admin Settings',
        href: '/settings',
        icon: Settings,
        permissions: [NAV_PERMISSIONS.settingsRead],
      },
    ],
  },
];

const navigationItems = navigationGroups.flatMap((group) => group.items);

export const getVisibleNavigationGroups = (permissions: string[]): NavigationGroup[] => {
  return navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.permissions.length === 0
          ? true
          : item.permissions.every((permission) => permissions.includes(permission)),
      ),
    }))
    .filter((group) => group.items.length > 0);
};

export const getNavigationItemByPath = (pathname: string): NavigationItem | undefined => {
  return [...navigationItems]
    .sort((left, right) => right.href.length - left.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
};

export const buildBreadcrumbs = (pathname: string): Array<{ title: string; href?: string }> => {
  const currentItem = getNavigationItemByPath(pathname);

  if (!currentItem) {
    return [
      { title: 'Workspace', href: '/overview' },
      { title: 'Overview', href: '/overview' },
    ];
  }

  const group = navigationGroups.find((navigationGroup) =>
    navigationGroup.items.some((item) => item.href === currentItem.href),
  );

  const groupCrumb =
    group && group.title !== currentItem.title ? [{ title: group.title }] : [];

  return [
    { title: 'Workspace', href: '/overview' },
    ...groupCrumb,
    { title: currentItem.title, href: currentItem.href },
  ];
};
