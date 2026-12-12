import { OrgHierarchyPanel } from '../../../../components/hr/org-hierarchy-panel';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrOrgPage() {
  return (
    <>
      <PageHeader
        title="Org Hierarchy"
        description="Reference org structure used by positions, assignments, and manager alignment."
      />
      <OrgHierarchyPanel />
    </>
  );
}
