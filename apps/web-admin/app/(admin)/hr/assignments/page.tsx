import { AssignmentsTable } from '../../../../components/hr/assignments-table';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrAssignmentsPage() {
  return (
    <>
      <PageHeader
        title="Assignment History"
        description="Effective-dated employee movement, transfers, and manager alignment."
      />
      <AssignmentsTable />
    </>
  );
}
