import { EmployeeDirectory } from '../../../../components/hr/employee-directory';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrEmployeesPage() {
  return (
    <>
      <PageHeader
        title="Employee Directory"
        description="Core employee profiles with current assignment context and editable profile records."
      />
      <EmployeeDirectory />
    </>
  );
}
