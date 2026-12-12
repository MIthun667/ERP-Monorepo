import { ModulePlaceholderPage } from '../../../components/shell/module-placeholder-page';

export default function FinancePage() {
  return (
    <ModulePlaceholderPage
      title="Finance & Accounts"
      description="Payables, expenses, period controls, subledger postings, and finance approvals will be organized in this workspace."
      panels={[
        { title: 'Payables', value: 'Invoice intake and settlement operations' },
        { title: 'Expense Control', value: 'Claim review, reimbursement, and audit traceability' },
        { title: 'Accounting Linkage', value: 'Posting status and period close visibility' },
      ]}
    />
  );
}
