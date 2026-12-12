import { cn } from '../../lib/utils/cn';

type StatusBadgeProps = {
  status: string;
};

const toneMap: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  OPEN: 'border-sky-200 bg-sky-50 text-sky-700',
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  INACTIVE: 'border-slate-200 bg-slate-100 text-slate-700',
  ENDED: 'border-slate-200 bg-slate-100 text-slate-700',
  CLOSED: 'border-slate-200 bg-slate-100 text-slate-700',
  ON_LEAVE: 'border-violet-200 bg-violet-50 text-violet-700',
  SUSPENDED: 'border-rose-200 bg-rose-50 text-rose-700',
  TERMINATED: 'border-rose-200 bg-rose-50 text-rose-700',
  NOT_CONFIGURED: 'border-slate-200 bg-slate-100 text-slate-700',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]',
        toneMap[status] ?? 'border-slate-200 bg-slate-100 text-slate-700',
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}
