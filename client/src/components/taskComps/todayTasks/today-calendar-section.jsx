import { useEffect, useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { CalendarTaskCard } from "./today-task-cards";
import {
  buildTimedTaskColumns,
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
  DAY_COLUMN_DEFAULT_WIDTH,
  DAY_COLUMN_MAX_WIDTH,
  DAY_COLUMN_MIN_WIDTH,
  formatDayLabel,
  formatHourLabel,
  formatWeekdayLabel,
  HOUR_ROW_HEIGHT,
} from "./today-tasks-utils";

export function TodayCalendarSection({
  weekDays,
  todayISO,
  selectedDateISO,
  setSelectedDate,
  tasksByDate,
  dragOverDate,
  setDragOverDate,
  draggedTask,
  onMoveTask,
  categoryColorMap,
  categoryNameMap,
  selectedTaskId,
  movingTaskId,
  statusUpdatingTaskId,
  onSelectTask,
  onOpenTask,
  onStatusChange,
  onStartDrag,
  onEndDrag,
  timeSlots,
}) {
  const [columnWidths, setColumnWidths] = useState(() =>
    weekDays.reduce((acc, dateStr) => ({ ...acc, [dateStr]: DAY_COLUMN_DEFAULT_WIDTH }), {})
  );
  const [resizeState, setResizeState] = useState(null);

  useEffect(() => {
    setColumnWidths((prev) =>
      weekDays.reduce(
        (acc, dateStr) => ({
          ...acc,
          [dateStr]: prev?.[dateStr] ?? DAY_COLUMN_DEFAULT_WIDTH,
        }),
        {}
      )
    );
  }, [weekDays]);

  useEffect(() => {
    if (!resizeState) return undefined;

    const handlePointerMove = (event) => {
      const nextWidth = Math.max(
        DAY_COLUMN_MIN_WIDTH,
        Math.min(DAY_COLUMN_MAX_WIDTH, resizeState.startWidth + (event.clientX - resizeState.startX))
      );

      setColumnWidths((prev) => ({
        ...prev,
        [resizeState.dateStr]: nextWidth,
      }));
    };

    const handlePointerUp = () => {
      setResizeState(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [resizeState]);

  const gridTemplateColumns = useMemo(
    () => `84px ${weekDays.map((dateStr) => `${columnWidths[dateStr] ?? DAY_COLUMN_DEFAULT_WIDTH}px`).join(" ")}`,
    [columnWidths, weekDays]
  );
  const totalCalendarWidth =
    84 +
    weekDays.reduce((sum, dateStr) => sum + (columnWidths[dateStr] ?? DAY_COLUMN_DEFAULT_WIDTH), 0);

  return (
    <section className="flex h-[840px] flex-col border-x border-border/70 bg-card xl:order-2">
      <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-foreground">Week calendar</p>
          <p className="text-xs text-muted-foreground">
            Drop a task into any day column to reschedule it.
          </p>
        </div>
    
      </div>

      <div className="flex-1 overflow-auto pr-4 py-0">
        <div
          className=" rounded-[28px]  ring-2 ring-gray-700 bg-background"
          style={{ minWidth: `${totalCalendarWidth}px` }}
        >
          <div className="sticky top-0 z-40">

            <div
              className="grid border-b border-border bg-card"
              style={{ gridTemplateColumns }}
            >
              <div className="sticky left-0 z-45  border-r border-border px-3 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground bg-card">
                Week
              </div>
              {weekDays.map((dateStr) => {
                const dayTasks = tasksByDate[dateStr];
                const totalCount = (dayTasks?.allDay?.length || 0) + (dayTasks?.timed?.length || 0);
                const isToday = dateStr === todayISO;
                const isSelected = dateStr === selectedDateISO;

                return (
                  <div
                    key={`header-${dateStr}`}
                    className={`relative border-r border-border last:border-r-0 ${
                      isSelected ? "bg-[var(--primary0)]/8" : "hover:bg-accent/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className="h-full w-full px-3 py-2 pr-5 text-left transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap">
                          <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {formatWeekdayLabel(dateStr)}
                          </p>

                          <p className="shrink-0 text-base font-bold text-foreground">
                            {formatDayLabel(dateStr)}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {totalCount} task{totalCount === 1 ? "" : "s"}
                          </p>
                        </div>

                        {isToday ? (
                          <span className="shrink-0 rounded-full bg-[var(--primary0)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--primary0-foreground)]">
                            Today
                          </span>
                        ) : null}
                      </div>
                    </button>
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Resize ${formatWeekdayLabel(dateStr)} column`}
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setResizeState({
                          dateStr,
                          startX: event.clientX,
                          startWidth: columnWidths[dateStr] ?? DAY_COLUMN_DEFAULT_WIDTH,
                        });
                      }}
                      className="absolute right-0 top-0 z-10 h-full w-3 cursor-col-resize touch-none"
                    >
                      <span className="absolute bottom-3 right-1 h-8 w-[3px] rounded-full bg-border/80" />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="grid border-b border-border bg-card/70"
            style={{ gridTemplateColumns }}
          >
            <div className="sticky left-0 border-r  border-border px-3 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground bg-card">
              All day
            </div>
            {weekDays.map((dateStr) => {
              const isSelected = dateStr === selectedDateISO;
              const isDragOver = dragOverDate === dateStr;
              const allDayTasks = tasksByDate[dateStr]?.allDay || [];

              return (
                <div
                  key={`allday-${dateStr}`}
                  onClick={() => setSelectedDate(dateStr)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverDate(dateStr);
                  }}
                  onDragLeave={() => {
                    if (dragOverDate === dateStr) setDragOverDate(null);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (draggedTask?.task) void onMoveTask(draggedTask.task, dateStr);
                  }}
                  className={`min-h-[116px] border-r border-border p-2 transition last:border-r-0 ${
                    isSelected ? "bg-[var(--primary0)]/6" : ""
                  } ${isDragOver ? "bg-[var(--primary0)]/12" : ""}`}
                >
                  <div className="flex flex-col gap-2">
                    {allDayTasks.length ? (
                      allDayTasks.map((task) => (
                        <CalendarTaskCard
                          key={`all-day-${dateStr}-${task.id}`}
                          task={task}
                          occurrenceDate={dateStr}
                          categoryColor={categoryColorMap[task.category.id]}
                          categoryName={categoryNameMap[task.category.id]}
                          compact
                          selected={task.id === selectedTaskId}
                          dragging={movingTaskId === task.id}
                          statusLoading={statusUpdatingTaskId === task.id}
                          statusDisabled={dateStr < todayISO}
                          todayISO={todayISO}
                          onClick={() => onSelectTask(task, dateStr)}
                          onDoubleClick={() => onOpenTask(task, dateStr)}
                          onStatusChange={(status) => onStatusChange(task.id, status, dateStr)}
                          onDragStart={() => onStartDrag(task, dateStr)}
                          onDragEnd={onEndDrag}
                          selectedDateISO={selectedDateISO}
                        />
                      ))
                    ) : (
                      <div className="flex h-full min-h-[88px] items-center justify-center rounded-[18px] border border-dashed border-border text-center text-xs text-muted-foreground">
                        Add or drop tasks
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
         

          
            <div
              className="grid  "
              style={{ gridTemplateColumns }}
            >
            <div className="sticky left-0 z-30">
              <div className="border-r border-border bg-card">
                {timeSlots.map((hour) => (
                  <div
                    key={`time-${hour}`}
                    className="flex h-[72px] items-start justify-end border-b border-border pr-3 pt-2 text-xs text-muted-foreground last:border-b-0"
                  >
                    {formatHourLabel(hour)}
                  </div>
                ))}
              </div>
            </div>

              {weekDays.map((dateStr) => {
                const isSelected = dateStr === selectedDateISO;
                const isDragOver = dragOverDate === dateStr;
                const timedTasks = tasksByDate[dateStr]?.timed || [];
                const positionedTasks = buildTimedTaskColumns(timedTasks);

                return (
                  <div
                    key={`timed-${dateStr}`}
                    onClick={() => setSelectedDate(dateStr)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragOverDate(dateStr);
                    }}
                    onDragLeave={() => {
                      if (dragOverDate === dateStr) setDragOverDate(null);
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (draggedTask?.task) void onMoveTask(draggedTask.task, dateStr);
                    }}
                    className={`relative border-r border-border last:border-r-0 ${
                      isSelected ? "bg-[var(--primary0)]/4" : ""
                    } ${isDragOver ? "bg-[var(--primary0)]/10" : ""}`}
                    style={{ height: `${(CALENDAR_END_HOUR - CALENDAR_START_HOUR + 1) * HOUR_ROW_HEIGHT}px` }}
                  >
                    {timeSlots.map((hour, index) => (
                      <div
                        key={`${dateStr}-slot-${hour}`}
                        className={`h-[72px] border-b border-border/80 ${index % 2 === 0 ? "bg-background" : "bg-card/20"}`}
                      />
                    ))}

                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_95%,rgba(148,163,184,0.18)_100%)]" />

                    {positionedTasks.map(({ task, layout, column, columnsCount }) => {
                      const gap = 8;
                      const laneWidthPercent = 80;
                      const centeredOffset = (100 - laneWidthPercent) / 2;
                      const cardWidthPercent = laneWidthPercent / columnsCount;
                      const width = `calc(${cardWidthPercent}% - ${gap}px)`;
                      const left = `calc(${centeredOffset}% + ${cardWidthPercent * column}% + ${gap / 2}px)`;

                      return (
                        <div
                          key={`${dateStr}-${task.id}`}
                          className="absolute z-10"
                          style={{
                            top: `${layout.top}px`,
                            height: `${layout.height}px`,
                            width,
                            left,
                          }}
                        >
                          <CalendarTaskCard
                            task={task}
                            occurrenceDate={dateStr}
                            categoryColor={categoryColorMap[task.category.id]}
                            categoryName={categoryNameMap[task.category.id]}
                            compact={layout.height < 110}
                            selected={task.id === selectedTaskId}
                            dragging={movingTaskId === task.id}
                            statusLoading={statusUpdatingTaskId === task.id}
                            statusDisabled={dateStr < todayISO}
                            todayISO={todayISO}
                            onClick={() => onSelectTask(task, dateStr)}
                            onDoubleClick={() => onOpenTask(task, dateStr)}
                            onStatusChange={(status) => onStatusChange(task.id, status, dateStr)}
                            onDragStart={() => onStartDrag(task, dateStr)}
                            onDragEnd={onEndDrag}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      
    </section>
  );
}
