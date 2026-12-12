export function LoadingShell() {
  return (
    <div className="grid gap-4">
      <div className="h-28 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)]" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-32 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)]" />
        <div className="h-32 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)]" />
        <div className="h-32 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)]" />
      </div>
    </div>
  );
}
