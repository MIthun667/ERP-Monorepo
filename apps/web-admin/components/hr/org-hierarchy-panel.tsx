'use client';

import { useOrgHierarchy } from '../../lib/hr/hooks';
import type { OrgNode } from '../../types/hr';
import { DashboardCard } from '../dashboard/dashboard-card';

function OrgNodeList({
  nodes,
  depth = 0,
}: {
  nodes: OrgNode[] | undefined;
  depth?: number;
}) {
  if (!nodes) {
    return null;
  }

  return (
    <div className="space-y-3">
      {nodes.map((node) => (
        <div key={node.id} className="rounded-lg border border-[var(--app-border)] bg-[var(--app-panel-muted)] px-4 py-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div style={{ paddingLeft: depth * 12 }}>
              <div className="text-sm font-semibold text-[var(--app-fg)]">{node.name}</div>
              <div className="text-sm text-[var(--app-muted)]">{node.type}</div>
            </div>
            <div className="text-sm text-[var(--app-muted)]">
              {node.headcount} headcount {node.managerName ? `· Manager: ${node.managerName}` : ''}
            </div>
          </div>
          {node.children?.length ? <div className="mt-3"><OrgNodeList depth={depth + 1} nodes={node.children} /></div> : null}
        </div>
      ))}
    </div>
  );
}

export function OrgHierarchyPanel() {
  const { data, isLoading } = useOrgHierarchy();

  return (
    <DashboardCard title="Org hierarchy" description="Reference structure used by positions and assignments">
      {isLoading ? <div className="text-sm text-[var(--app-muted)]">Loading org hierarchy...</div> : <OrgNodeList nodes={data} />}
    </DashboardCard>
  );
}
