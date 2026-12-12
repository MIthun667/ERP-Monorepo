import { ChevronRight } from 'lucide-react';

import { DashboardCard } from '../dashboard/dashboard-card';
import { PageHeader } from './page-header';
import { PageShell } from './page-shell';

type ModulePlaceholderPageProps = {
  title: string;
  description: string;
  panels: Array<{
    title: string;
    value: string;
  }>;
};

export function ModulePlaceholderPage({
  title,
  description,
  panels,
}: ModulePlaceholderPageProps) {
  return (
    <PageShell>
      <PageHeader title={title} description={description} />
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {panels.map((panel) => (
            <DashboardCard key={panel.title} title={panel.title}>
              <p className="text-sm leading-6 text-[var(--app-muted)]">{panel.value}</p>
            </DashboardCard>
          ))}
        </div>
        <DashboardCard title="Workspace Queue" description="Shell placeholder">
          <div className="space-y-3">
            {['Configuration required', 'Permissions gating ready', 'Module routes connected'].map(
              (item) => (
                <div
                  key={item}
                  className="flex items-center justify-between rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-3 py-2"
                >
                  <span className="text-sm text-[var(--app-fg)]">{item}</span>
                  <ChevronRight className="h-4 w-4 text-[var(--app-muted)]" />
                </div>
              ),
            )}
          </div>
        </DashboardCard>
      </div>
    </PageShell>
  );
}
