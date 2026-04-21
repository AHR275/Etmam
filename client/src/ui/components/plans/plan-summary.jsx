export default function PlanSummary({
  tasksCount,
  notesCount,
  subTasksCount,
  appliedCount,
}) {
  return (
    <div className="inline-flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs md:text-sm">
      <span className="text-muted-foreground">
        Tasks: <span className="font-semibold text-foreground">{tasksCount}</span>
      </span>
      <span className="text-muted-foreground">
        Notes: <span className="font-semibold text-foreground">{notesCount}</span>
      </span>
      <span className="text-muted-foreground">
        Subtasks: <span className="font-semibold text-foreground">{subTasksCount}</span>
      </span>
      <span className="text-muted-foreground">
        Applied: <span className="font-semibold text-foreground">{appliedCount}</span>
      </span>
    </div>
  );
}
