import { TaskDetail } from "../taskStatus/task-detail";

export function TodayTaskDetailsSection({
  detailTaskId,
  selectedTask,
  detailDate,
  onClear,
  statusUpdatingTaskId,
}) {
  if (!detailTaskId) return null;

  return (
    <aside className="xl:order-3">
      <section className="flex h-[840px] flex-col bg-card">
        <div className="border-b border-border/70 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Task details</p>
              <p className="text-xs text-muted-foreground">
                Double-click any task card to pin full details here.
              </p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="rounded-2 border border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {selectedTask ? (
            <TaskDetail
              task={selectedTask}
              selectedDate={detailDate}
              statusUpdating={statusUpdatingTaskId === selectedTask.id}
            />
          ) : null}
        </div>
      </section>
    </aside>
  );
}
