import { useContext, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  createTaskListContextValue,
  TaskListContext,
  TasksContext,
} from "../../contexts/dashboardContexts";
import { AddActions } from "../../components/baseComps/addActions";
import { ConfirmActionDialog } from "../../components/baseComps/confirm-actions-dialog";
import { TodayCalendarSection } from "../../components/taskComps/todayTasks/today-calendar-section";
import { TodayTaskDetailsSection } from "../../components/taskComps/todayTasks/today-task-details-section";
import { TodayTaskPanelSection } from "../../components/taskComps/todayTasks/today-task-panel-section";
import {
  addDaysISO,
  daysBetweenISO,
  formatWeekRange,
  getAnchorDateISO,
  intervalOr1,
  isOnOrAfter,
  isOnOrBefore,
  jsDayToDbWeekday,
  monthsBetweenISO,
  normalizeCalendarDate,
  normalizeMonthdays,
  normalizeWeekdays,
  shiftISODate,
  startOfWeekISO,
  taskTimeSortValue,
  toDateOnlyISO,
} from "../../components/taskComps/todayTasks/today-tasks-utils";
import {
  getTaskStatusForDate,
  hasTaskStatusForDate,
} from "../../components/taskComps/todayTasks/today-task-cards";

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-[24px] border border-border bg-background/90 p-4 backdrop-blur-sm">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-black text-foreground">{value}</p>
    </div>
  );
}

function buildTaskMovePayload(task, sourceDateISO, targetDateISO, userTimeZone) {
  if (!task?.id || sourceDateISO === targetDateISO) return null;
  const diffDays = daysBetweenISO(sourceDateISO, targetDateISO);
  const payload = {
    id: task.id,
    user_id: task.user_id,
    category_id: task.category_id,
    title: task.title,
    description: task.description,
    difficulty: task.difficulty,
    importance: task.importance,
    type: task.type,
    due_at: task.due_at,
    time_of_day: task.time_of_day,
    recurrence_frequency: task.recurrence_frequency,
    recurrence_interval: task.recurrence_interval,
    recurrence_by_weekday: task.recurrence_by_weekday,
    recurrence_by_monthday: task.recurrence_by_monthday,
    recurrence_start_date: task.recurrence_start_date,
    recurrence_end_date: task.recurrence_end_date,
    recurrence_anchor_date: task.recurrence_anchor_date,
    reminder: {
      enabled: Boolean(task.reminder_enabled),
      before_minutes: task.reminder_before_minutes ?? null,
    },
  };

  if (task.type === "one_time") {
    const current = task.due_at ? new Date(task.due_at) : null;
    const hours = current && !Number.isNaN(current.getTime()) ? String(current.getHours()).padStart(2, "0") : "09";
    const minutes = current && !Number.isNaN(current.getTime()) ? String(current.getMinutes()).padStart(2, "0") : "00";

    return {
      ...payload,
      due_at: new Date(`${targetDateISO}T${hours}:${minutes}`).toISOString(),
    };
  }

  if (task.type !== "recurring") return null;

  // const recurringPayload = {
  //   ...payload,
  //   recurrence_start_date: shiftISODate(task.recurrence_start_date, diffDays),
  //   recurrence_end_date: shiftISODate(task.recurrence_end_date, diffDays),
  //   recurrence_anchor_date: shiftISODate(
  //     getAnchorDateISO(task, task.recurrence_start_date, userTimeZone),
  //     diffDays
  //   ),
  // };

  if (task.recurrence_frequency === "daily") return payload;

  if (task.recurrence_frequency === "weekly") {
    const weekdays = normalizeWeekdays(task.recurrence_by_weekday);
    // if (weekdays.length > 1) {
    //   throw new Error("Weekly tasks with multiple weekdays should be edited from the task dialog.");
    // }
    let newDays = payload.recurrence_by_weekday.filter(d=> d!==jsDayToDbWeekday(new Date(sourceDateISO).getDay()));
    newDays.push(jsDayToDbWeekday(new Date(targetDateISO).getDay())); 
    // payload.recurrence_by_weekday.filter(d=> d!==jsDayToDbWeekday(new Date(sourceDateISO).getDay()));
    // payload.recurrence_by_weekday.push(jsDayToDbWeekday(new Date(targetDateISO).getDay()));
    payload.recurrence_by_weekday = newDays;
    return payload;
  }

  if (task.recurrence_frequency === "monthly") {
    const monthdays = normalizeMonthdays(task.recurrence_by_monthday);
    // if (monthdays.length > 1) {
    //   throw new Error("Monthly tasks with multiple dates should be edited from the task dialog.");
    // }
    let newDays = payload.recurrence_by_monthday.filter(d=> d!==new Date(sourceDateISO).getDay());
    newDays.push(new Date(targetDateISO).getDate());
    // payload.recurrence_by_monthday.filter(d=> d!==new Date(sourceDateISO).getDay());
    // payload.recurrence_by_monthday.push(new Date(targetDateISO).getDate());
    payload.recurrence_by_monthday = newDays ; 
    return payload;
  }

  return payload;
}

function getTaskOccurrenceDateInWeek(task, weekDays, userTimeZone, preferredDate) {
  if (preferredDate && weekDays.includes(preferredDate)) {
    if (task.type === "one_time") {
      if (normalizeCalendarDate(task.due_at, userTimeZone) === preferredDate) return preferredDate;
    } else if (task.type === "recurring") {
      return preferredDate;
    }
  }

  return (
    weekDays.find((dateStr) => {
      if (task.type === "one_time") return normalizeCalendarDate(task.due_at, userTimeZone) === dateStr;
      return true;
    }) || preferredDate || weekDays[0]
  );
}

export default function TodayTasksPage() {
  const ctx = useContext(TasksContext);
  const taskListContextValue = useMemo(() => createTaskListContextValue(ctx), [ctx]);
  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const categories = ctx?.categories?.values?.items || [];
  const user = ctx?.app?.user;
  const userTimeZone = ctx?.app?.userTimeZone || "UTC";
  const editTask = ctx?.categories?.tasks?.handles?.edit;
  const deleteTask = ctx?.categories?.tasks?.handles?.delete;
  const updateTaskStatus = ctx?.categories?.tasks?.handles?.updateStatus;
  const notify = ctx?.app?.notify;

  const categoryColorMap = useMemo(
    () => categories.reduce((acc, category) => ({ ...acc, [category.id]: category.color }), {}),
    [categories]
  );
  const categoryNameMap = useMemo(
    () => categories.reduce((acc, category) => ({ ...acc, [category.id]: category.name }), {}),
    [categories]
  );

  const todayISO = normalizeCalendarDate(new Date(), userTimeZone) || toDateOnlyISO(new Date());
  const [referenceDate, setReferenceDate] = useState(todayISO);
  const [selectedDate, setSelectedDate] = useState(todayISO);
  console.log("selectedDate:", selectedDate);
// console.log("selectedDateISO:", selectedDateISO);

  const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(true);
  const [panelScope, setPanelScope] = useState("day");
  const [statusFilter, setStatusFilter] = useState("all");
  const [perPage, setPerPage] = useState(6);
  const [page, setPage] = useState(1);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [detailTaskId, setDetailTaskId] = useState(null);
  const [detailDate, setDetailDate] = useState(todayISO);
  const [statusUpdatingTaskId, setStatusUpdatingTaskId] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverDate, setDragOverDate] = useState(null);
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [deleteState, setDeleteState] = useState({ open: false, task: null, loading: false });

  const selectedDateISO = normalizeCalendarDate(selectedDate, userTimeZone) || todayISO;
  const weekStartISO = startOfWeekISO(referenceDate);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDaysISO(weekStartISO, index)),
    [weekStartISO]
  );
  const timeSlots = useMemo(() => Array.from({ length: 25 }, (_, index) => index), []);

  const isTaskDueOnDate = (task, dateStr) => {
    if (!task || !dateStr) return false;
    if (task.type === "one_time") return normalizeCalendarDate(task.due_at, userTimeZone) === dateStr;
    if (task.type !== "recurring") return false;

    const startDate = normalizeCalendarDate(task.recurrence_start_date, userTimeZone);
    const endDate = normalizeCalendarDate(task.recurrence_end_date, userTimeZone);
    if (!isOnOrAfter(dateStr, startDate) || !isOnOrBefore(dateStr, endDate)) return false;

    const interval = intervalOr1(task);
    const anchor = getAnchorDateISO(task, startDate || dateStr, userTimeZone);
    if (!anchor) return false;

    const date = new Date(dateStr);
    const dbWeekday = jsDayToDbWeekday(date.getDay());
    const dayOfMonth = date.getDate();

    if (task.recurrence_frequency === "daily") {
      const diffDays = daysBetweenISO(anchor, dateStr);
      return diffDays >= 0 && diffDays % interval === 0;
    }

    if (task.recurrence_frequency === "weekly") {
      const days = normalizeWeekdays(task.recurrence_by_weekday);
      const effectiveDays = days.length ? days : [jsDayToDbWeekday(new Date(anchor).getDay())];
      if (!effectiveDays.includes(dbWeekday)) return false;
      const diffWeeks = Math.floor(daysBetweenISO(startOfWeekISO(anchor), startOfWeekISO(dateStr)) / 7);
      return diffWeeks >= 0 && diffWeeks % interval === 0;
    }

    if (task.recurrence_frequency === "monthly") {
      const days = normalizeMonthdays(task.recurrence_by_monthday);
      const effectiveDays = days.length ? days : [new Date(anchor).getDate()];
      if (!effectiveDays.includes(dayOfMonth)) return false;
      const diffMonths = monthsBetweenISO(anchor, dateStr);
      return diffMonths >= 0 && diffMonths % interval === 0;
    }

    return false;
  };

  const tasksByDate = useMemo(
    () =>
      weekDays.reduce((acc, dateStr) => {
        const items = tasks
          .filter((task) => task.user_id === user?.id)
          .filter((task) => isTaskDueOnDate(task, dateStr))
          .sort((a, b) => taskTimeSortValue(a) - taskTimeSortValue(b));

        acc[dateStr] = {
          allDay: items.filter((task) => !task?.time_of_day && !task?.due_at),
          timed: items.filter((task) => task?.time_of_day || task?.due_at),
        };
        return acc;
      }, {}),
    [tasks, user?.id, weekDays]
  );

  const selectedDayTasks = [
    ...(tasksByDate[selectedDateISO]?.allDay || []),
    ...(tasksByDate[selectedDateISO]?.timed || []),
  ];

  const weekTasks = useMemo(() => {
    const seen = new Set();
    return weekDays.flatMap((dateStr) =>
      [...(tasksByDate[dateStr]?.allDay || []), ...(tasksByDate[dateStr]?.timed || [])].filter((task) => {
        if (seen.has(task.id)) return false;
        seen.add(task.id);
        return true;
      })
    );
  }, [tasksByDate, weekDays]);

  const panelTasks = useMemo(() => {
    const sourceTasks = panelScope === "day" ? selectedDayTasks : weekTasks;
    return sourceTasks.filter((task) =>
      statusFilter === "all"
        ? true
        : getTaskStatusForDate(
            task,
            panelScope === "day"
              ? selectedDateISO
              : getTaskOccurrenceDateInWeek(task, weekDays, userTimeZone, selectedDateISO),
            todayISO
          ) === statusFilter
    );
  }, [panelScope, selectedDayTasks, weekTasks, statusFilter, selectedDateISO, weekDays, userTimeZone, todayISO]);

  const totalPages = Math.max(1, Math.ceil(panelTasks.length / perPage));
  const paginatedPanelTasks = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    return panelTasks.slice(startIndex, startIndex + perPage);
  }, [panelTasks, page, perPage]);

  const selectedTask =
    tasks.find((task) => task.id === detailTaskId) ||
    tasks.find((task) => task.id === selectedTaskId) ||
    null;

  const counts = useMemo(
    () =>
      weekTasks.reduce(
        (acc, task) => {
          const status = getTaskStatusForDate(
            task,
            getTaskOccurrenceDateInWeek(task, weekDays, userTimeZone, selectedDateISO),
            todayISO
          );
          acc.total += 1;
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        { total: 0, waiting: 0, progressing: 0, completed: 0, missed: 0, delayed: 0, overdued: 0 }
      ),
    [weekTasks, weekDays, userTimeZone, selectedDateISO, todayISO]
  );

  useEffect(() => {
    if (!weekDays.includes(selectedDateISO)) setSelectedDate(weekStartISO);
  }, [selectedDateISO, weekDays, weekStartISO]);

  useEffect(() => {
    setPage(1);
  }, [panelScope, selectedDateISO, statusFilter, perPage, weekStartISO]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    if (!selectedTaskId && paginatedPanelTasks[0]?.id) setSelectedTaskId(paginatedPanelTasks[0].id);
  }, [paginatedPanelTasks, selectedTaskId]);

  const handleInlineStatusChange = async (taskId, status, statusDate = selectedDateISO) => {
    if (!taskId || !updateTaskStatus) return;
    if (statusDate < todayISO) {
      notify?.("Restricted", "Task status for past days cannot be changed from this view.", "warning");
      return;
    }
    try {
      setStatusUpdatingTaskId(taskId);
      await updateTaskStatus(taskId, status, statusDate);
      notify?.("Success", "Task status updated successfully.", "success");
    } catch (error) {
      notify?.("Error", error.message || "Failed to update task status.", "error");
    } finally {
      setStatusUpdatingTaskId(null);
    }
  };

  const handleMoveTask = async (task, targetDateISO) => {
    if (!task || !targetDateISO || !draggedTask?.date) return;
    const sourceDateISO = draggedTask.date;
    try {
      const payload = buildTaskMovePayload(task, sourceDateISO, targetDateISO, userTimeZone);
      if (!payload) return;
      setMovingTaskId(task.id);
      await editTask?.(payload);

      if (targetDateISO > sourceDateISO && updateTaskStatus) {
        const sourceStatus = getTaskStatusForDate(task, sourceDateISO, todayISO);
        const sourceHasExplicitStatus = hasTaskStatusForDate(task, sourceDateISO);

        if (!sourceHasExplicitStatus || sourceStatus === "missed") {
          await updateTaskStatus(task.id, "delayed",targetDateISO,  sourceDateISO);
        } else if (sourceStatus === "completed") {
          await updateTaskStatus(task.id, "overdued",targetDateISO,  sourceDateISO);
        }
      }

      setSelectedDate(targetDateISO);
      setReferenceDate(targetDateISO);
    } catch (error) {
      notify?.("Error", error.message || "Failed to move task.", "error");
    } finally {
      setMovingTaskId(null);
      setDraggedTask(null);
      setDragOverDate(null);
    }
  };

  const handleSelectTask = (task, dateStr = selectedDateISO) => {
    setSelectedTaskId(task.id);
    setDetailDate(dateStr);
  };

  const handleOpenTask = (task, dateStr = selectedDateISO) => {
    setSelectedTaskId(task.id);
    setDetailTaskId(task.id);
    setDetailDate(dateStr);
  };

  return (
    <TaskListContext.Provider value={taskListContextValue}>
      <div className="bg-background px-4 py-4 sm:px-6">
        <ConfirmActionDialog
          isOpen={deleteState.open}
          onClose={() => setDeleteState({ open: false, task: null, loading: false })}
          onConfirm={async () => {
            if (!deleteState.task) return;
            try {
              setDeleteState((prev) => ({ ...prev, loading: true }));
              await deleteTask?.(deleteState.task);
              notify?.("Success", "Task deleted successfully.", "success");
              setDeleteState({ open: false, task: null, loading: false });
            } catch (error) {
              notify?.("Error", error.message || "Failed to delete task.", "error");
              setDeleteState((prev) => ({ ...prev, loading: false }));
            }
          }}
          title="Delete task"
          description={`Are you sure you want to delete "${deleteState.task?.title || ""}"? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
          loading={deleteState.loading}
        />

        <div className="mx-auto max-w-[1700px] space-y-5">
          <div className="overflow-hidden rounded-[36px] border border-border bg-card shadow-sm">
            <div className="bg-[radial-gradient(circle_at_top_left,rgba(58,130,246,0.18),transparent_42%),radial-gradient(circle_at_top_right,rgba(16,185,129,0.14),transparent_35%)] p-6">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-muted-foreground">Today tasks calendar</p>
                  <h1 className="mt-2 text-3xl font-black text-foreground">Weekly task planner</h1>
                  <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                    Drag tasks across the week, update status in place, and open any card for full history.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceDate(addDaysISO(weekStartISO, -7));
                      setSelectedDate(addDaysISO(weekStartISO, -7));
                    }}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2 border border-border bg-background transition hover:border-[var(--primary0)]/40"
                    aria-label="Previous week"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="rounded-[24px] border border-border bg-background px-5 py-3 text-center">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Week of</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{formatWeekRange(weekStartISO)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceDate(addDaysISO(weekStartISO, 7));
                      setSelectedDate(addDaysISO(weekStartISO, 7));
                    }}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2 border border-border bg-background transition hover:border-[var(--primary0)]/40"
                    aria-label="Next week"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceDate(todayISO);
                      setSelectedDate(todayISO);
                    }}
                    className="rounded-2 bg-[var(--primary0)] px-4 py-3 text-sm font-semibold text-[var(--primary0-foreground)] transition hover:opacity-90"
                  >
                    Back to today
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <SummaryCard label="Week tasks" value={counts.total} />
                <SummaryCard label="Waiting" value={counts.waiting} />
                <SummaryCard label="In progress" value={counts.progressing} />
                <SummaryCard label="Completed" value={counts.completed} />
                <SummaryCard label="At risk" value={counts.missed + counts.delayed + counts.overdued} />
              </div>
            </div>
          </div>

          <AddActions />

          <div className="overflow-hidden rounded-[40px] border border-border bg-card shadow-sm">
            <div
              className="grid gap-0 xl:items-stretch xl:justify-center"
              style={{
                gridTemplateColumns: isTaskPanelOpen
                  ? detailTaskId
                    ? "320px minmax(0,60%) 320px"
                    : "320px minmax(0,1fr)"
                  : detailTaskId
                    ? "72px minmax(0,1fr) 320px"
                    : "72px minmax(0,1fr)",
              }}
            >
              <aside className="xl:order-1">
                <TodayTaskPanelSection
                  isOpen={isTaskPanelOpen}
                  onToggleOpen={() => setIsTaskPanelOpen((prev) => !prev)}
                  panelScope={panelScope}
                  setPanelScope={setPanelScope}
                  selectedDateISO={selectedDateISO}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  perPage={perPage}
                  setPerPage={setPerPage}
                  panelTasks={panelTasks}
                  paginatedPanelTasks={paginatedPanelTasks}
                  page={page}
                  totalPages={totalPages}
                  setPage={setPage}
                  selectedTaskId={selectedTaskId}
                  movingTaskId={movingTaskId}
                  categoryColorMap={categoryColorMap}
                  categoryNameMap={categoryNameMap}
                  weekDays={weekDays}
                  userTimeZone={userTimeZone}
                  todayISO={todayISO}
                  onSelectTask={handleSelectTask}
                  onOpenTask={handleOpenTask}
                  onStartDrag={(task, date) => setDraggedTask({ task, date })}
                  onEndDrag={() => {
                    setDraggedTask(null);
                    setDragOverDate(null);
                  }}
                  getTaskOccurrenceDateInWeek={getTaskOccurrenceDateInWeek}
                  weekStartISO={weekStartISO}
                />
              </aside>

              <TodayCalendarSection
                weekDays={weekDays}
                todayISO={todayISO}
                selectedDateISO={selectedDate}
                setSelectedDate={setSelectedDate}
                tasksByDate={tasksByDate}
                dragOverDate={dragOverDate}
                setDragOverDate={setDragOverDate}
                draggedTask={draggedTask}
                onMoveTask={handleMoveTask}
                categoryColorMap={categoryColorMap}
                categoryNameMap={categoryNameMap}
                selectedTaskId={selectedTaskId}
                movingTaskId={movingTaskId}
                statusUpdatingTaskId={statusUpdatingTaskId}
                onSelectTask={handleSelectTask}
                onOpenTask={handleOpenTask}
                onStatusChange={handleInlineStatusChange}
                onStartDrag={(task, date) => setDraggedTask({ task, date })}
                onEndDrag={() => {
                  setDraggedTask(null);
                  setDragOverDate(null);
                }}
                timeSlots={timeSlots}
              />

              <TodayTaskDetailsSection
                detailTaskId={detailTaskId}
                selectedTask={selectedTask}
                detailDate={detailDate}
                onClear={() => setDetailTaskId(null)}
                statusUpdatingTaskId={statusUpdatingTaskId}
              />
            </div>
          </div>
        </div>
      </div>
    </TaskListContext.Provider>
  );
}
