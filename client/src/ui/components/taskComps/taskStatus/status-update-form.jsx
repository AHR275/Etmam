import { useEffect, useState } from "react";
import { TASK_STATUS_OPTIONS } from "../../../../lib/taskStatus";

export function StatusUpdateForm({
  currentStatus,
  onSubmit,
  loading = false,
}) {
  const [status, setStatus] = useState(currentStatus || "waiting");

  useEffect(() => {
    setStatus(currentStatus || "waiting");
  }, [currentStatus]);

  return (
    <form
      className="rounded-[24px] border border-border bg-background p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(status);
      }}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="flex-1 text-sm text-muted-foreground">
          <span className="mb-2 block">Update status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-2 border border-border bg-card px-3 py-2 text-foreground outline-none"
          >
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded-2 bg-[var(--primary0)] px-4 py-2 text-sm font-semibold text-[var(--primary0-foreground)] disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save status"}
        </button>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Status updates are recorded with today&apos;s date.
      </p>
    </form>
  );
}
