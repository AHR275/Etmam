import { useContext, useState } from "react";
import { useLocation } from "react-router-dom";

// import { TasksContext } from "../dashboard";
import {
  TasksContext,
  TaskListContext,
  createTaskListContextValue,
} from "../../contexts/dashboardContexts";

import { DateNavigation } from "../../components/date-navigation";
import { TaskList } from "../../components/taskComps/task-list";
import { AddActions } from "../../components/baseComps/addActions";

const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Parse YYYY-MM-DD as local midnight
function parseISODate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Stable day number for local calendar-day comparisons
function dayNumberLocal(dateStr) {
  const d = parseISODate(dateStr);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}

// Convert timestamptz / ISO datetime string into YYYY-MM-DD in user's timezone
function isoFromTimestamptz(value, tz = userTz) {
  if (!value) return null;

  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  if (!year || !month || !day) return null;
  return `${year}-${month}-${day}`;
}

// One normalizer for any date-like value
function normalizeCalendarDate(value, tz = userTz) {
  if (!value) return null;

  // already date-only
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  // timestamp-like string
  if (typeof value === "string" && /T/.test(value)) {
    return isoFromTimestamptz(value, tz);
  }

  // Date object or any fallback parseable value
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;

  return toDateOnlyISO(d);
}

// Map JS weekday (0 Sun..6 Sat) -> DB weekday (1 Mon..7 Sun)
function jsDayToDbWeekday(jsDay) {
  return jsDay === 0 ? 7 : jsDay;
}

function isOnOrAfter(dateStr, startDateStr) {
  if (!startDateStr) return true;
  return dayNumberLocal(dateStr) >= dayNumberLocal(startDateStr);
}

function isOnOrBefore(dateStr, endDateStr) {
  if (!endDateStr) return true;
  return dayNumberLocal(dateStr) <= dayNumberLocal(endDateStr);
}

function daysBetweenISO(a, b) {
  return Math.floor(dayNumberLocal(b) - dayNumberLocal(a));
}

function startOfWeekISO(dateStr) {
  const d = parseISODate(dateStr);
  const jsDay = d.getDay();
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
  d.setDate(d.getDate() - mondayOffset);
  return toDateOnlyISO(d);
}

function monthsBetweenISO(a, b) {
  const da = parseISODate(a);
  const db = parseISODate(b);

  return (
    (db.getFullYear() - da.getFullYear()) * 12 +
    (db.getMonth() - da.getMonth())
  );
}

function intervalOr1(task) {
  const n = Number(task.recurrence_interval);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

function normalizeWeekdays(days) {
  if (!Array.isArray(days)) return [];
  return days
    .map((d) => Number(d))
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
}

function normalizeMonthdays(days) {
  if (!Array.isArray(days)) return [];
  return days
    .map((d) => Number(d))
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= 31);
}

function getAnchorDateISO(task, fallbackDateStr) {
  const raw =
    task.recurrence_anchor_date ||
    task.recurrence_start_date ||
    fallbackDateStr ||
    task.due_at ||
    null;

  return normalizeCalendarDate(raw);
}

export default function TodayTasksPage() {
  const location = useLocation();
  const ctx = useContext(TasksContext);

  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const taskListCtx = createTaskListContextValue(ctx);

  const [selectedDate, setSelectedDate] = useState(toDateOnlyISO(new Date()));

  const selectedDateISO =
    normalizeCalendarDate(selectedDate) || toDateOnlyISO(new Date());

  const isTaskDueOnDate = (task, dateStr) => {
    if (!task || !dateStr) return false;

    // one-time
    if (task.type === "one_time") {
      const dueDate = normalizeCalendarDate(task.due_at);
      if (!dueDate) return false;
      return dueDate === dateStr;
    }

    // recurring
    if (task.type === "recurring") {
      const startDate = normalizeCalendarDate(task.recurrence_start_date);
      const endDate = normalizeCalendarDate(task.recurrence_end_date);

      if (!isOnOrAfter(dateStr, startDate)) return false;
      if (!isOnOrBefore(dateStr, endDate)) return false;

      const interval = intervalOr1(task);
      const anchor = getAnchorDateISO(task, startDate || dateStr);
      if (!anchor) return false;

      const date = parseISODate(dateStr);
      const dbWeekday = jsDayToDbWeekday(date.getDay());
      const dayOfMonth = date.getDate();

      // daily
      if (task.recurrence_frequency === "daily") {
        const diffDays = daysBetweenISO(anchor, dateStr);
        return diffDays >= 0 && diffDays % interval === 0;
      }

      // weekly
      if (task.recurrence_frequency === "weekly") {
        const days = normalizeWeekdays(task.recurrence_by_weekday);

        const effectiveDays = days.length
          ? days
          : [jsDayToDbWeekday(parseISODate(anchor).getDay())];

        if (!effectiveDays.includes(dbWeekday)) return false;

        const anchorWeekStart = startOfWeekISO(anchor);
        const thisWeekStart = startOfWeekISO(dateStr);
        const diffWeeks =
          Math.floor(daysBetweenISO(anchorWeekStart, thisWeekStart) / 7);

        return diffWeeks >= 0 && diffWeeks % interval === 0;
      }

      // monthly
      if (task.recurrence_frequency === "monthly") {
        const days = normalizeMonthdays(task.recurrence_by_monthday);

        const effectiveDays = days.length
          ? days
          : [parseISODate(anchor).getDate()];

        if (!effectiveDays.includes(dayOfMonth)) return false;

        const diffMonths = monthsBetweenISO(anchor, dateStr);
        return diffMonths >= 0 && diffMonths % interval === 0;
      }

      return false;
    }

    return false;
  };

  const filteredTasks = tasks.filter((task) =>
    isTaskDueOnDate(task, selectedDateISO)
  );

  return (
    <div className="px-6">
      <div className="max-w-4xl mx-auto">
        <DateNavigation
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <div className="space-y-4 mt-4">
          <AddActions />
          <TaskListContext.Provider value={taskListCtx}>

            <TaskList  tasks={filteredTasks} selectedDate={selectedDate} />
          </TaskListContext.Provider>
        </div>
      </div>
    </div>
  );
}
