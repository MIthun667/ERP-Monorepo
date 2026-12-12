import { LeaveRequestsTable } from '../../../../components/hr/leave-requests-table';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrLeavePage() {
  return (
    <>
      <PageHeader
        title="Leave Requests"
        description="Leave submission, approval control, and balance visibility."
      />
      <LeaveRequestsTable />
    </>
  );
}
