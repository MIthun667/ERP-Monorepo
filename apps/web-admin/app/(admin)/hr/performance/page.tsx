import { PerformanceReviewsTable } from '../../../../components/hr/performance-reviews-table';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrPerformancePage() {
  return (
    <>
      <PageHeader
        title="Performance Reviews"
        description="Foundation read model for performance reviews pending persistence."
      />
      <PerformanceReviewsTable />
    </>
  );
}
