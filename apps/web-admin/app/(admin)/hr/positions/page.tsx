import { PositionsTable } from '../../../../components/hr/positions-table';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrPositionsPage() {
  return (
    <>
      <PageHeader
        title="Positions"
        description="Organizational positions and active structure definitions."
      />
      <PositionsTable />
    </>
  );
}
