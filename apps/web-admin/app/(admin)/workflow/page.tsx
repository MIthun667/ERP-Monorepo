import { ModulePlaceholderPage } from '../../../components/shell/module-placeholder-page';

export default function WorkflowPage() {
  return (
    <ModulePlaceholderPage
      title="Workflow"
      description="Reusable approval chains, dynamic approvers, task queues, and exception handling will be mounted in this section."
      panels={[
        { title: 'Definitions', value: 'Reusable approval blueprint catalog' },
        { title: 'In-flight Work', value: 'Pending approvals, escalations, and blockers' },
        { title: 'Execution Audit', value: 'Decision trail and process history' },
      ]}
    />
  );
}
