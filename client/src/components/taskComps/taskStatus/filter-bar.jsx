export function FilterBar({
  status,
  onStatusChange,
  owner,
  onOwnerChange,
  perPage,
  onPerPageChange,
}) {
  return (
    <div className="rounded-[28px] border border-border bg-card p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm text-muted-foreground">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="rounded-2 border border-border bg-background px-3 py-2 text-foreground outline-none"
          >
            <option value="all">All statuses</option>
            <option value="waiting">Waiting</option>
            <option value="progressing">Progressing</option>
            <option value="completed">Completed</option>
            <option value="missed">Missed</option>
            <option value="delayed">Delayed</option>
            <option value="overdued">Overdued</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-muted-foreground">
          <span>Owner</span>
          <select
            value={owner}
            onChange={(event) => onOwnerChange(event.target.value)}
            className="rounded-2 border border-border bg-background px-3 py-2 text-foreground outline-none"
          >
            <option value="me">My tasks</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-muted-foreground">
          <span>Rows per page</span>
          <select
            value={perPage}
            onChange={(event) => onPerPageChange(Number(event.target.value))}
            className="rounded-2 border border-border bg-background px-3 py-2 text-foreground outline-none"
          >
            <option value={4}>4</option>
            <option value={6}>6</option>
            <option value={8}>8</option>
            <option value={12}>12</option>
          </select>
        </label>
      </div>
    </div>
  );
}
