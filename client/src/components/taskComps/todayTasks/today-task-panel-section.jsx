import { ChevronLeft, ChevronRight, ListFilter } from "lucide-react";
import { Pagination } from "../taskStatus/pagination";
import { PanelTaskCard } from "./today-task-cards";
import {
  formatDayLabel,
  formatFullDateLabel,
  formatWeekRange,
} from "./today-tasks-utils";
import { TASK_STATUS_OPTIONS } from "../../../lib/taskStatus";
import { getTaskStatusForDate } from "./today-task-cards";

export function TodayTaskPanelSection({
  isOpen,
  onToggleOpen,
  panelScope,
  setPanelScope,
  selectedDateISO,
  statusFilter,
  setStatusFilter,
  perPage,
  setPerPage,
  panelTasks,
  paginatedPanelTasks,
  page,
  totalPages,
  setPage,
  selectedTaskId,
  movingTaskId,
  categoryColorMap,
  categoryNameMap,
  weekDays,
  userTimeZone,
  todayISO,
  onSelectTask,
  onOpenTask,
  onStartDrag,
  onEndDrag,
  getTaskOccurrenceDateInWeek,
  weekStartISO,
}) {
  if (!isOpen) {
    return (
      <section className="flex h-[840px] flex-col items-center justify-start border-r border-border/70 bg-card py-4">
        <button
          type="button"
          onClick={onToggleOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2  ring-2 ring-gray-700   text-foreground transition hover:border-[var(--primary0)]/40"
          aria-label="Open task panel"
          title="Open task panel"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="mt-4 flex flex-1 items-center">
          <span className="rotate-180 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground [writing-mode:vertical-rl]">
            Task panel
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-[840px] flex-col bg-card">
      <div className="border-b border-border/70 px-4 py-4">
        <div className=" ">
          <div className="flex flex-row justify-between">

          <div>
            <p className="text-sm font-semibold text-foreground">Task panel</p>
            <p className="text-xs text-muted-foreground">{formatFullDateLabel(selectedDateISO)}</p>
          </div>
            <button
              type="button"
              onClick={onToggleOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2  ring-2 ring-gray-700   text-foreground transition hover:!bg-accent"
              aria-label="Close task panel"
              title="Close task panel"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-2  ring-2 ring-gray-700   p-1">
              <button
                type="button"
                onClick={() => setPanelScope("day")}
                className={`rounded-2 px-3 py-1.5 text-xs font-semibold transition   ${
                  panelScope === "day"
                    ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
                    : "text-muted-foreground bg-transparent"
                }  hover:bg-secondary
                ` }
              >
                Tasks by day
              </button>
              <button
                type="button"
                onClick={() => setPanelScope("week")}
                className={`rounded-2 px-3 py-1.5 text-xs font-semibold transition hover:bg-secondary ${
                  panelScope === "week"
                    ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]"
                    : "text-muted-foreground"
                }`}
              >
                Tasks by week
              </button>
            </div>
          
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-muted-foreground">
            <span className="mb-2 inline-flex items-center gap-2">
              <ListFilter className="h-4 w-4" />
              Status filter
            </span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-2  ring-2 ring-gray-700 bg-card   px-3 py-2 text-foreground outline-none"
            >
              <option value="all">All statuses</option>
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm text-muted-foreground">
            <span className="mb-2 block">Tasks per page</span>
            <select
              value={perPage}
              onChange={(event) => setPerPage(Number(event.target.value))}
              className="w-full rounded-2  ring-2 ring-gray-700 bg-card  px-3 py-2 text-foreground outline-none "
            >
              <option className="hover:bg-accent" value={4}>4</option>
              <option className="hover:bg-accent" value={6}>6</option>
              <option className="hover:bg-accent" value={8}>8</option>
              <option className="hover:bg-accent" value={12}>12</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <div className="rounded-[24px]  ring-2 ring-gray-700   px-4 py-3">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {panelScope === "day" ? "Selected day" : "Selected week"}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {panelScope === "day"
              ? `${panelTasks.length} task${panelTasks.length === 1 ? "" : "s"} on ${formatDayLabel(selectedDateISO)}`
              : `${panelTasks.length} task${panelTasks.length === 1 ? "" : "s"} in ${formatWeekRange(weekStartISO)}`}
          </p>
        </div>

        {paginatedPanelTasks.length ? (
          paginatedPanelTasks.map((task) => {
            const occurrenceDate =
              panelScope === "day"
                ? selectedDateISO
                : getTaskOccurrenceDateInWeek(task, weekDays, userTimeZone, selectedDateISO);

            return (
            <PanelTaskCard
              key={`panel-${task.id}`}
              task={task}
              categoryColor={categoryColorMap[task.category_id]}
              categoryName={categoryNameMap[task.category_id]}
              status={getTaskStatusForDate(task, occurrenceDate, todayISO)}
              selected={task.id === selectedTaskId}
              dragging={movingTaskId === task.id}
              onClick={() => onSelectTask(task)}
              onDoubleClick={() => onOpenTask(task)}
              onDragStart={() =>
                onStartDrag(
                  task,
                  occurrenceDate
                )
              }
              onDragEnd={onEndDrag}
            />
            );
          })
        ) : (
          <div className="rounded-[24px] border border-dashed border-border   p-6 text-center text-sm text-muted-foreground">
            No tasks match the current panel and filter.
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </section>
  );
}
