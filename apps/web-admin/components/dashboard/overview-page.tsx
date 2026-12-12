import { Bot, BriefcaseBusiness, CircleDollarSign, ListTodo, ShieldAlert, Ticket } from 'lucide-react';

import { DashboardCard } from './dashboard-card';
import { StatCard } from './stat-card';
import { PageHeader } from '../shell/page-header';
import { PageShell } from '../shell/page-shell';

const summaryCards = [
  {
    label: 'Open approvals',
    value: '42',
    change: '9 due within 24 hours',
    icon: <ListTodo className="h-4 w-4" />,
  },
  {
    label: 'Support backlog',
    value: '118',
    change: '14 at SLA risk',
    icon: <Ticket className="h-4 w-4" />,
  },
  {
    label: 'Pending postings',
    value: '23',
    change: '5 awaiting finance review',
    icon: <CircleDollarSign className="h-4 w-4" />,
  },
  {
    label: 'AI reviews',
    value: '16',
    change: '4 anomaly flags need review',
    icon: <Bot className="h-4 w-4" />,
  },
];

const workQueues = [
  { title: 'Workflow approvals', owner: 'Operations Control', count: '12 pending', status: 'Escalation watch' },
  { title: 'Invoice review', owner: 'Finance Shared Services', count: '8 pending', status: '2 close-period blockers' },
  { title: 'Support triage', owner: 'Service Desk', count: '21 open', status: '6 urgent' },
  { title: 'HR change actions', owner: 'People Operations', count: '5 pending', status: 'Assignment updates queued' },
];

const activityItems = [
  { title: 'Journal batch awaiting approval', detail: 'Batch JB-2026-031 requires finance sign-off', time: '12m ago' },
  { title: 'Access role added', detail: 'Support Lead granted to two users', time: '37m ago' },
  { title: 'Ticket priority escalated', detail: 'Customer impact flagged on support queue', time: '1h ago' },
  { title: 'AI suggestion rejected', detail: 'Document extraction confidence below review threshold', time: '2h ago' },
];

export function OverviewPage() {
  return (
    <PageShell>
      <PageHeader
        title="Overview"
        description="Operational summary across approvals, service work, finance controls, and automation review queues."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <StatCard key={card.label} change={card.change} icon={card.icon} label={card.label} value={card.value} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <DashboardCard title="Operational queues" description="Immediate work requiring review or action">
          <div className="overflow-hidden rounded-lg border border-[var(--app-border)]">
            <div className="grid grid-cols-[1.5fr_1fr_0.8fr] border-b border-[var(--app-border)] bg-[var(--app-panel-muted)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--app-muted)]">
              <span>Queue</span>
              <span>Owner</span>
              <span>Status</span>
            </div>
            <div className="divide-y divide-[var(--app-border)]">
              {workQueues.map((queue) => (
                <div
                  key={queue.title}
                  className="grid grid-cols-1 gap-3 px-4 py-3 text-sm text-[var(--app-fg)] md:grid-cols-[1.5fr_1fr_0.8fr]"
                >
                  <div>
                    <div className="font-medium">{queue.title}</div>
                    <div className="mt-1 text-[var(--app-muted)]">{queue.count}</div>
                  </div>
                  <div className="text-[var(--app-muted)]">{queue.owner}</div>
                  <div className="font-medium text-[var(--app-warning)]">{queue.status}</div>
                </div>
              ))}
            </div>
          </div>
        </DashboardCard>

        <DashboardCard title="Control posture" description="Cross-functional attention areas">
          <div className="space-y-3">
            <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--app-fg)]">
                <ShieldAlert className="h-4 w-4 text-[var(--app-warning)]" />
                Period close watch
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">
                One accounting period has unresolved subledger events blocking close readiness.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--app-fg)]">
                <BriefcaseBusiness className="h-4 w-4 text-[var(--app-accent)]" />
                Workforce changes
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">
                Three employee assignment changes are pending manager and HR confirmation.
              </p>
            </div>
          </div>
        </DashboardCard>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <DashboardCard title="Recent activity" description="Platform-level events and operator actions">
          <div className="space-y-3">
            {activityItems.map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-[var(--app-fg)]">{item.title}</div>
                    <div className="mt-1 text-sm leading-6 text-[var(--app-muted)]">{item.detail}</div>
                  </div>
                  <div className="text-xs uppercase tracking-[0.14em] text-[var(--app-muted)]">
                    {item.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard title="Readiness by workspace" description="Shell placeholders for module surfaces">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['HR', 'Assignment, leave, attendance'],
              ['Finance', 'Invoices, expenses, payments'],
              ['Support', 'Queues, SLA, escalations'],
              ['Workflow', 'Definitions, tasks, decisions'],
              ['AI', 'Suggestions and review lifecycle'],
              ['Settings', 'Access, controls, configuration'],
            ].map(([title, detail]) => (
              <div
                key={title}
                className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-3"
              >
                <div className="text-sm font-semibold text-[var(--app-fg)]">{title}</div>
                <div className="mt-1 text-sm leading-6 text-[var(--app-muted)]">{detail}</div>
              </div>
            ))}
          </div>
        </DashboardCard>
      </section>
    </PageShell>
  );
}
