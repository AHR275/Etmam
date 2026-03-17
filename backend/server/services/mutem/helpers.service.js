
export function getTodayYmdInTimezone(timezone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function toYmdInTimezone(dateLike, timezone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(dateLike));
}

export function isCompletedOnDate(task, dateStr, timezone) {
  const completedDates = task?.completed_dates || task?.completedDates || [];
  if (!Array.isArray(completedDates)) return false;

  return completedDates.some((entry) => {
    const value = entry?.completed_on || entry?.date || entry;
    if (!value) return false;
    return toYmdInTimezone(value, timezone) === dateStr;
  });
}

export function isTaskForToday(task, todayYmd, timezone) {
  if (task?.type === "one_time") {
    if (!task?.due_at) return false;
    return toYmdInTimezone(task.due_at, timezone) === todayYmd;
  }

  if (task?.type === "recurring") {
    const start = task?.recurrence_start_date;
    const end = task?.recurrence_end_date;

    if (start && todayYmd < String(start).slice(0, 10)) return false;
    if (end && todayYmd > String(end).slice(0, 10)) return false;

    return true;
  }

  return false;
}

export function isTaskOverdue(task, todayYmd, timezone) {
  if (!task?.due_at) return false;

  const dueYmd = toYmdInTimezone(task.due_at, timezone);
  const done = isCompletedOnDate(task, dueYmd, timezone);

  return dueYmd < todayYmd && !done;
}