import { HrOverview } from '../../../components/hr/hr-overview';
import { PageHeader } from '../../../components/shell/page-header';

export default function HrPage() {
  return (
    <>
      <PageHeader
        title="HR & People Operations"
        description="Employee records, org alignment, assignment history, attendance, leave, and review foundations."
      />
      <HrOverview />
    </>
  );
}
