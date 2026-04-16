import { TaskStatusBadge } from "./task-status-badge";

export function StatusHistoryTable({ history = [], loading = false }) {
  if (loading) {
    return (
      <div className="rounded-[24px] border border-border bg-background/70 p-4 text-sm text-muted-foreground">
        Loading status history...
      </div>
    );
  }

  if (!history.length) {
    return (
      <div className="rounded-[24px] border border-border bg-background/70 p-4 text-sm text-muted-foreground">
        No status history yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((item) => (
        <div
          key={`${item.status_date}-${item.status}`}
          className="rounded-[24px] border border-border bg-background/70 p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Status date</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{item.status_date}</p>
            </div>
            <TaskStatusBadge status={item.status} />
          </div>

          <div className="mt-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Updated:</span>{" "}
            {item.changed_at ? new Date(item.changed_at).toLocaleString() : "No timestamp"}
          </div>
        </div>
      ))}
    </div>
  );
}
