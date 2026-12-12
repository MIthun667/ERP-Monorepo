import { AttendanceWorkspace } from '../../../../components/hr/attendance-workspace';
import { PageHeader } from '../../../../components/shell/page-header';

export default function HrAttendancePage() {
  return (
    <>
      <PageHeader
        title="Attendance"
        description="Check-in and check-out operations with current open-session visibility."
      />
      <AttendanceWorkspace />
    </>
  );
}
