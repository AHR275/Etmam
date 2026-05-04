import { useContext, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  createTaskListContextValue,
  TaskListContext,
  TasksContext,
} from "../../contexts/dashboardContexts";
import { AddActions } from "../../components/baseComps/addActions";
import { ConfirmActionDialog } from "../../components/baseComps/confirm-actions-dialog";
import { ConfirmOptionsDialog } from "../../components/baseComps/confirm-option-dialog";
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

function SummaryCard({ label, value, hint }) {
  return (
    <div className="group relative overflow-hidden rounded-[28px] border border-border0/60 bg-background/80 p-4 shadow-sm backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-[var(--primary0)]/30 hover:shadow-md">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--primary0)]/70 via-[var(--primary0)]/30 to-transparent opacity-70" />

      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>

      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-black tracking-tight text-foreground">
          {value}
        </p>

        {hint && (
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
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

  if (task.recurrence_frequency === "daily") {
    const sourceDate = new Date(sourceDateISO);
    const targetDate = new Date(targetDateISO);

    // Calculate the difference in milliseconds
    const diffInMs = Math.abs(targetDate - sourceDate);

    // Convert the difference into days
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

    // Check if the difference equals the recurrence interval
    // console.log(diffDays ," : "  , task.recurrence_interval);
    if (diffInDays === task.recurrence_interval || diffInDays*-1 === task.recurrence_interval ) {
      throw new Error("This task is already on this date");
    }

    return payload;
  }

  if (task.recurrence_frequency === "weekly") {
    const weekdays = normalizeWeekdays(task.recurrence_by_weekday);
    // if (weekdays.length > 1) {
    //   throw new Error("Weekly tasks with multiple weekdays should be edited from the task dialog.");
    // }
    if (payload.recurrence_by_weekday.some(day => jsDayToDbWeekday(new Date(targetDateISO).getDay()) === day)) 
      throw new Error("This task is already on this date");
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
    if(payload.recurrence_by_monthday.some(d=> new Date(targetDateISO).getDate()===day ))
      throw new Error("This task is already on this date");
    let newDays = payload.recurrence_by_monthday.filter(d=> d!==new Date(sourceDateISO).getDate());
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
  const [mobileSheet, setMobileSheet] = useState({
  open: false,
  view: "panel", // "panel" | "details"
});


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

  const [actionOptionsDialog, setActionOptionsDialog] = useState({
  isOpen: false,
  title: "",
  description: "",
  variant: "primary",
  loading: false,
  context: null,
  options: [],
});

const openActionOptionsDialog = ({
  title,
  description,
  variant = "primary",
  context = null,
  options = [],
}) => {
  setActionOptionsDialog({
    isOpen: true,
    title,
    description,
    variant,
    loading: false,
    context,
    options,
  });
};

const closeActionOptionsDialog = () => {
  setActionOptionsDialog((prev) => ({
    ...prev,
    isOpen: false,
    loading: false,
    context: null,
    options: [],
  }));
};

const setActionOptionsLoading = (loading) => {
  setActionOptionsDialog((prev) => ({
    ...prev,
    loading,
  }));
};

const cancelActionOptionsDialog = () => {
  setMovingTaskId(null);
  setDraggedTask(null);
  setDragOverDate(null);
  closeActionOptionsDialog();
};

  const selectedDateISO = normalizeCalendarDate(selectedDate, userTimeZone) || todayISO;
  const weekStartISO = startOfWeekISO(referenceDate);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDaysISO(weekStartISO, index)),
    [weekStartISO]
  );
  const timeSlots = useMemo(() => Array.from({ length: 25 }, (_, index) => index), []);

  const isTaskDueOnDate = (task, dateStr) => {
    if (!task || !dateStr) return false;
    if (task.statusHistory.some(history => history.status_date === dateStr 
      && history.status === 'moved_from'
    ) ) {
      console.log("movedFrom : " , task.title ," : ", dateStr);
      return false;
    }
    if (task.statusHistory.some(history => history.status_date === dateStr)) {
      return true;
    }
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
    // Ensure target date is not in the past
    if (targetDateISO >= todayISO && updateTaskStatus) {
      const sourceStatus = getTaskStatusForDate(task, sourceDateISO, todayISO);
      const sourceHasExplicitStatus = hasTaskStatusForDate(task, sourceDateISO);

      // Open the dialog asking if the user wants to move it only for this week or all weeks
      openActionOptionsDialog({
        title: "Move task",
        description: `Do you want to move this task only for this week, or update the task schedule for all weeks?`,
        variant: "info",
        context: {
          type: "move-task",
          task,
          sourceDateISO,
          targetDateISO,
        },
        options: [
          {
            key: "only-this-week",
            label: "Only this week",
            description:
              "Move only this occurrence. The task schedule will not change for future weeks.",
            onClick: async () => {
              try {
                if (sourceStatus === "missed") {
                  // Update status for missed task and move for this week only
                  await updateTaskStatus(task.id, "delayed", targetDateISO, sourceDateISO);
                } else if (sourceStatus === "completed") {
                  // Move completed task to overdue status for this week only
                  await updateTaskStatus(task.id, "overdued", targetDateISO, sourceDateISO);
                } else {
                  // Handle any other statuses
                  await updateTaskStatus(task.id, "waiting", targetDateISO, sourceDateISO);
                 
                }
                await updateTaskStatus(task.id, "moved_from", sourceDateISO, sourceDateISO);


                setSelectedDate(targetDateISO);
                setReferenceDate(targetDateISO);
                closeActionOptionsDialog();
              } catch (error) {
                notify?.("Error", error.message || "Failed to move task for this week.", "error");
              }
            },
          },
          {
            key: "all-weeks",
            label: "Apply to all weeks",
            description:
              "Update the task schedule, so future weeks follow the new date.",
            onClick: async () => {
              try {
                if (sourceStatus === "missed") {
                  // Move missed task for all weeks
                  await updateTaskStatus(task.id, "delayed", targetDateISO, sourceDateISO);
                } else if (sourceStatus === "completed") {
                  // Move completed task to overdue for all weeks
                  await updateTaskStatus(task.id, "overdued", targetDateISO, sourceDateISO);
                } else {
                  // Handle other statuses and move task for all weeks
                  await updateTaskStatus(task.id, "waiting", targetDateISO, sourceDateISO);
                  
                }
                // If task is moved for all weeks, update the recurrence settings
                const payload = buildTaskMovePayload(task, sourceDateISO, targetDateISO, userTimeZone);
                if (payload) {
                  setMovingTaskId(task.id);
                  await editTask?.(payload); // Move task for all weeks
                }
                setSelectedDate(targetDateISO);
                setReferenceDate(targetDateISO);
                closeActionOptionsDialog();
              } catch (error) {
                notify?.("Error", error.message || "Failed to update task for all weeks.", "error");
              }
            },
          },
        ],
      });
    } else {
      notify?.("Too late", "The past has already gone", "warning");
    }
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
  const handleMobileSelectDate = (dateISO) => {
  setSelectedDate(dateISO);
  setDetailTaskId(null);
  setMobileSheet({
    open: true,
    view: "panel",
  });
};

const handleMobileSelectTask = (task, dateStr = selectedDateISO) => {
  setSelectedTaskId(task.id);
  setDetailTaskId(task.id);
  setDetailDate(dateStr);
  setMobileSheet({
    open: true,
    view: "details",
  });
};

const closeMobileSheet = () => {
  setMobileSheet((prev) => ({
    ...prev,
    open: false,
  }));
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

        <ConfirmOptionsDialog
            isOpen={actionOptionsDialog.isOpen}
            onClose={cancelActionOptionsDialog}
            title={actionOptionsDialog.title}
            description={actionOptionsDialog.description}
            variant={actionOptionsDialog.variant}
            loading={actionOptionsDialog.loading}
            options={actionOptionsDialog.options}
        />

        <div className="mx-auto max-w-[1700px] space-y-5 pb-24 xl:pb-0">
  {/* Header */}
  <section className="overflow-hidden rounded-[28px] bg-card shadow-xl/10">
    <div className="flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-stretch xl:justify-between">
      {/* Left side: title + week controls */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Today tasks calendar
          </p>

          <h1 className="mt-1 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            Weekly task planner
          </h1>

          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Drag tasks, update status, and review your weekly workload.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setReferenceDate(addDaysISO(weekStartISO, -7));
              setSelectedDate(addDaysISO(weekStartISO, -7));
              setMobileSheet({ open: true, view: "panel" });
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-transparent transition hover:!bg-accent"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-[170px] rounded-2xl px-4 py-2 text-center ring-2 ring-gray-700">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Week of
            </p>
            <p className="mt-0.5 text-sm font-black text-foreground">
              {formatWeekRange(weekStartISO)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setReferenceDate(addDaysISO(weekStartISO, 7));
              setSelectedDate(addDaysISO(weekStartISO, 7));
              setMobileSheet({ open: true, view: "panel" });
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-transparent transition hover:!bg-accent"
            aria-label="Next week"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setReferenceDate(todayISO);
              setSelectedDate(todayISO);
              setMobileSheet({ open: true, view: "panel" });
            }}
            className="h-10 rounded-2 bg-[var(--primary0)] px-4 text-sm text-[var(--primary0-foreground)] transition hover:opacity-90"
          >
            Today
          </button>
        </div>
      </div>

      {/* Right side: stats list */}
      <div className="w-full rounded-2xl p-3 ring-2 ring-gray-700 xl:w-[300px] xl:shrink-0">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-muted-foreground">
            Week summary
          </p>

          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
            {selectedDateISO}
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between rounded-xl px-3 py-2 transition hover:bg-muted/60">
            <span className="text-sm font-medium text-muted-foreground">
              Week tasks
            </span>
            <span className="text-sm font-black text-foreground">
              {counts.total}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl px-3 py-2 transition hover:bg-muted/60">
            <span className="text-sm font-medium text-muted-foreground">
              Waiting
            </span>
            <span className="text-sm font-black text-foreground">
              {counts.waiting}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl px-3 py-2 transition hover:bg-muted/60">
            <span className="text-sm font-medium text-muted-foreground">
              In progress
            </span>
            <span className="text-sm font-black text-foreground">
              {counts.progressing}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl px-3 py-2 transition hover:bg-muted/60">
            <span className="text-sm font-medium text-muted-foreground">
              Completed
            </span>
            <span className="text-sm font-black text-foreground">
              {counts.completed}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-destructive/10 px-3 py-2">
            <span className="text-sm font-bold text-destructive">
              At risk
            </span>
            <span className="text-sm font-black text-destructive">
              {counts.missed + counts.delayed + counts.overdued}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <AddActions />

  {/* Desktop layout */}
  <div className="hidden overflow-hidden rounded-[40px] bg-card shadow-sm shadow-xl/10 ring-2 ring-gray-700 xl:block">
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
        selectedDateISO={selectedDateISO}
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

  {/* Mobile layout */}
  <div className="xl:hidden">
    <div className="overflow-hidden rounded-[32px] bg-card shadow-sm ring-2 ring-gray-700">
      <TodayCalendarSection
        weekDays={weekDays}
        todayISO={todayISO}
        selectedDateISO={selectedDateISO}
        setSelectedDate={handleMobileSelectDate}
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
        onSelectTask={handleMobileSelectTask}
        onOpenTask={handleMobileSelectTask}
        onStatusChange={handleInlineStatusChange}
        onStartDrag={(task, date) => setDraggedTask({ task, date })}
        onEndDrag={() => {
          setDraggedTask(null);
          setDragOverDate(null);
        }}
        timeSlots={timeSlots}
      />
    </div>
  </div>

  {/* Mobile bottom sheet */}
  {mobileSheet.open && (
    <div className="fixed inset-x-0 bottom-0 z-50 xl:hidden">
      <div
        className="absolute inset-0 -top-[100vh] bg-black/30"
        onClick={closeMobileSheet}
      />

      <div className="relative rounded-t-[32px] border border-border0/60 bg-card shadow-2xl">
        <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-muted-foreground/30" />

        <div className="flex items-center justify-between border-b border-border0/50 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {mobileSheet.view === "details" ? "Task details" : "Selected day"}
            </p>

            <h2 className="text-base font-black text-foreground">
              {mobileSheet.view === "details"
                ? selectedTask?.title || "Task details"
                : selectedDateISO}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeMobileSheet}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-lg font-bold transition hover:bg-accent"
            aria-label="Close panel"
          >
            ×
          </button>
        </div>

        <div className="max-h-[72vh] overflow-y-auto">
          {mobileSheet.view === "details" ? (
            <TodayTaskDetailsSection
              detailTaskId={detailTaskId}
              selectedTask={selectedTask}
              detailDate={detailDate}
              onClear={() => {
                setDetailTaskId(null);
                setMobileSheet({
                  open: true,
                  view: "panel",
                });
              }}
              statusUpdatingTaskId={statusUpdatingTaskId}
            />
          ) : (
            <TodayTaskPanelSection
              isOpen={true}
              onToggleOpen={closeMobileSheet}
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
              onSelectTask={handleMobileSelectTask}
              onOpenTask={handleMobileSelectTask}
              onStartDrag={(task, date) => setDraggedTask({ task, date })}
              onEndDrag={() => {
                setDraggedTask(null);
                setDragOverDate(null);
              }}
              getTaskOccurrenceDateInWeek={getTaskOccurrenceDateInWeek}
              weekStartISO={weekStartISO}
            />
          )}
        </div>
      </div>
    </div>
  )}
</div>
      </div>
    </TaskListContext.Provider>
  );
}
