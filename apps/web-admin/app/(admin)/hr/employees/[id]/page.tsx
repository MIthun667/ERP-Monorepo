import { EmployeeProfile } from '../../../../../components/hr/employee-profile';
import { PageHeader } from '../../../../../components/shell/page-header';

type EmployeeProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EmployeeProfilePage({ params }: EmployeeProfilePageProps) {
  const { id } = await params;

  return (
    <>
      <PageHeader
        title="Employee Profile"
        description="Profile summary, current assignment, and assignment history."
      />
      <EmployeeProfile employeeId={id} />
    </>
  );
}
