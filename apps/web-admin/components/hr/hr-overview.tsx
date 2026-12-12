'use client';

import Link from 'next/link';
import { ArrowRight, BriefcaseBusiness, CalendarCheck2, GitBranch, Users } from 'lucide-react';

import { useEmployees, useAssignments, useLeaveRequests } from '../../lib/hr/hooks';
import { DashboardCard } from '../dashboard/dashboard-card';
import { StatCard } from '../dashboard/stat-card';

export function HrOverview() {
  const employeesQuery = useEmployees();
  const assignmentsQuery = useAssignments();
  const leaveRequestsQuery = useLeaveRequests();

  return (
    <div className="grid gap-4">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          change="Active workforce records"
          icon={<Users className="h-4 w-4" />}
          label="Employees"
          value={String(employeesQuery.data?.total ?? 0)}
        />
        <StatCard
          change="Effective-dated movement history"
          icon={<GitBranch className="h-4 w-4" />}
          label="Assignments"
          value={String(assignmentsQuery.data?.total ?? 0)}
        />
        <StatCard
          change="Pending and approved requests"
          icon={<CalendarCheck2 className="h-4 w-4" />}
          label="Leave requests"
          value={String(leaveRequestsQuery.data?.total ?? 0)}
        />
        <StatCard
          change="Position structure readiness"
          icon={<BriefcaseBusiness className="h-4 w-4" />}
          label="HR workspace"
          value="Ready"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DashboardCard title="People operations" description="Primary HR workspaces">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['/hr/employees', 'Employee directory', 'Profiles, status, and current assignment'],
              ['/hr/org', 'Org hierarchy', 'Reference structure and ownership'],
              ['/hr/positions', 'Positions', 'Position catalog and active status'],
              ['/hr/assignments', 'Assignments', 'Transfers and history'],
              ['/hr/attendance', 'Attendance', 'Check-in and open session tracking'],
              ['/hr/leave', 'Leave', 'Requests, balances, and approvals'],
            ].map(([href, title, detail]) => (
              <Link
                key={href}
                className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-4 py-3 transition hover:border-[var(--app-border-strong)] hover:bg-white"
                href={href}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-[var(--app-fg)]">{title}</div>
                  <ArrowRight className="h-4 w-4 text-[var(--app-muted)]" />
                </div>
                <div className="mt-2 text-sm leading-6 text-[var(--app-muted)]">{detail}</div>
              </Link>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard title="Current queue" description="Immediate HR operations">
          <div className="space-y-3">
            {[
              'Pending leave approvals',
              'Assignment changes awaiting review',
              'Open attendance sessions',
              'Performance review foundation records',
            ].map((item) => (
              <div key={item} className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3 text-sm text-[var(--app-fg)]">
                {item}
              </div>
            ))}
          </div>
        </DashboardCard>
      </section>
    </div>
  );
}
