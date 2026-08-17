import { Bell, Calendar, Clock3, FileText , Edit2 , Trash2 } from "lucide-react";
import { TaskStatusBadge } from "./task-status-badge";
import { StatusHistoryPanel } from "./status-history-panel";
import TaskDetailsPanels from "../taskDetailsPanels";
import { TasksContext } from "../../../contexts/dashboardContexts";
import { useContext } from "react";

function safeParseDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatLocalDateSafe(value) {
  const date = safeParseDate(value);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

function weekdayLabelFromDbValue(dbDay) {
  const map = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat", 7: "Sun" };
  return map[dbDay] ?? String(dbDay);
}

function getScheduleText(task) {
  if (task?.type === "one_time") {
    if (task?.due_at) return `Due: ${formatLocalDateSafe(task.due_at)}`;
    return "One-time task";
  }

  if (task?.type === "recurring") {
    const duration = `(${formatLocalDateSafe(task.recurrence_start_date)} ~ ${formatLocalDateSafe(
      task.recurrence_end_date
    )})`;

    if (task.recurrence_frequency === "daily") {
      if (task.recurrence_interval === 1) return `Repeats daily ${duration}`;
      return `Repeats every ${task.recurrence_interval} days ${duration}`;
    }

    if (task.recurrence_frequency === "weekly") {
      const days = Array.isArray(task.recurrence_by_weekday) ? task.recurrence_by_weekday : [];
      if (days.length) {
        const labels = days
          .slice()
          .sort((a, b) => a - b)
          .map(weekdayLabelFromDbValue)
          .join(", ");
        return `Weekly: ${labels} ${duration}`;
      }
      return `Weekly ${duration}`;
    }

    if (task.recurrence_frequency === "monthly") {
      const days = Array.isArray(task.recurrence_by_monthday) ? task.recurrence_by_monthday : [];
      if (days.length) {
        return `Monthly: Day ${days.slice().sort((a, b) => a - b).join(", ")} ${duration}`;
      }
      return `Monthly ${duration}`;
    }
  }

  return "Task";
}

function getReminderText(task) {
  if (!task?.reminder_enabled) return null;
  if (task?.reminder_before_minutes == null) return null;
  return `${task.reminder_before_minutes} min before`;
}

function getTimeText(task) {
  if (task?.type === "recurring") return task.time_of_day || null;

  if (task?.type === "one_time") {
    const date = safeParseDate(task.due_at);
    if (!date) return null;
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  return null;
}

export function TaskDetail({
  task,
  selectedDate,
  loading = false,
  statusUpdating = false,
}) {
  if (!task) {
    return (
      <div className="rounded-[32px] border border-border bg-card p-6 text-muted-foreground shadow-sm">
        Select a task to view its latest status and history.
      </div>
    );
  }

  const taskCtx = useContext(TasksContext); 
  const handles= taskCtx.categories.tasks.handles;
     

  const normalizedSelectedDate = selectedDate || task?.latestStatus?.status_date || "";
  const reminderText = getReminderText(task);
  const timeText = getTimeText(task);
  void loading;
  void statusUpdating;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Task detail</p>
          <h2 className="mt-1 text-2xl font-black text-foreground">{task.title}</h2>
        </div>
        <TaskStatusBadge status={task?.latestStatus?.status} />
      </div>

      <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handles.openEditDialog(task);
                }}
                className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-2 transition-colors"
                aria-label="Edit task"
              >
                <Edit2 className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handles.delete(task);
                }}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
                aria-label="Delete task"
              >
                <Trash2 className="w-5 h-5" />
              </button>
        </div>
        

      {task.description ? (
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <FileText className="mt-0.5 h-4 w-4" />
          <p>{task.description}</p>
        </div>
      ) : null}

      <div className="rounded-[28px] border border-border bg-background/70 p-4">
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{getScheduleText(task)}</span>
          </div>
          {timeText ? (
            <div className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              <span>{timeText}</span>
            </div>
          ) : null}
          {reminderText ? (
            <div className="inline-flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span>{reminderText}</span>
            </div>
          ) : null}
        </div>
      </div>

      <TaskDetailsPanels task={task} normalizedSelectedDate={normalizedSelectedDate} />

      {/* <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Status history
        </h3>
        <StatusHistoryPanel history={task.statusHistory || []} loading={loading} />
      </div> */}
    </div>
  );
}
