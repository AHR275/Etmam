export function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISODate(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysISO(dateStr, days) {
  const d = parseISODate(dateStr);
  d.setDate(d.getDate() + days);
  return toDateOnlyISO(d);
}

export function shiftISODate(dateStr, days) {
  if (!dateStr) return undefined;
  return addDaysISO(dateStr, days);
}

export function dayNumberLocal(dateStr) {
  const d = parseISODate(dateStr);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}

export function isoFromTimestamptz(value, tz) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return year && month && day ? `${year}-${month}-${day}` : null;
}

export function normalizeCalendarDate(value, tz) {
  if (!value) return null;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (typeof value === "string" && /T/.test(value)) return isoFromTimestamptz(value, tz);
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return toDateOnlyISO(d);
}

export function jsDayToDbWeekday(jsDay) {
  return jsDay === 0 ? 7 : jsDay;
}

export function isOnOrAfter(dateStr, startDateStr) {
  if (!startDateStr) return true;
  return dayNumberLocal(dateStr) >= dayNumberLocal(startDateStr);
}

export function isOnOrBefore(dateStr, endDateStr) {
  if (!endDateStr) return true;
  return dayNumberLocal(dateStr) <= dayNumberLocal(endDateStr);
}

export function daysBetweenISO(a, b) {
  return Math.floor(dayNumberLocal(b) - dayNumberLocal(a));
}

export function startOfWeekISO(dateStr) {
  const d = parseISODate(dateStr);
  const jsDay = d.getDay();
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
  d.setDate(d.getDate() - mondayOffset);
  return toDateOnlyISO(d);
}

export function monthsBetweenISO(a, b) {
  const da = parseISODate(a);
  const db = parseISODate(b);
  return (db.getFullYear() - da.getFullYear()) * 12 + (db.getMonth() - da.getMonth());
}

export function intervalOr1(task) {
  const n = Number(task.recurrence_interval);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

export function normalizeWeekdays(days) {
  if (!Array.isArray(days)) return [];
  return days.map(Number).filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
}

export function normalizeMonthdays(days) {
  if (!Array.isArray(days)) return [];
  return days.map(Number).filter((d) => Number.isInteger(d) && d >= 1 && d <= 31);
}

export function getAnchorDateISO(task, fallbackDateStr, tz) {
  const raw =
    task.recurrence_anchor_date ||
    task.recurrence_start_date ||
    fallbackDateStr ||
    task.due_at ||
    null;
  return normalizeCalendarDate(raw, tz);
}

export function formatTaskTiming(task) {
  if (task?.time_of_day) return String(task.time_of_day).slice(0, 5);
  if (!task?.due_at) return "Any time";
  const date = new Date(task.due_at);
  if (Number.isNaN(date.getTime())) return "Any time";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatWeekdayLabel(dateStr) {
  return parseISODate(dateStr).toLocaleDateString(undefined, { weekday: "short" });
}

export function formatDayLabel(dateStr) {
  return parseISODate(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatFullDateLabel(dateStr) {
  return parseISODate(dateStr).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatWeekRange(startDate) {
  const endDate = addDaysISO(startDate, 6);
  const start = parseISODate(startDate);
  const end = parseISODate(endDate);
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.toLocaleDateString(undefined, { month: "long" })} ${start.getDate()}-${end.getDate()}, ${end.getFullYear()}`;
  }

  return `${start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} - ${end.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function taskTimeSortValue(task) {
  if (task?.time_of_day) {
    const [hour, minute] = String(task.time_of_day).slice(0, 5).split(":").map(Number);
    return (hour || 0) * 60 + (minute || 0);
  }

  if (task?.due_at) {
    const date = new Date(task.due_at);
    if (!Number.isNaN(date.getTime())) return date.getHours() * 60 + date.getMinutes();
  }

  return Number.MAX_SAFE_INTEGER;
}

export const CALENDAR_START_HOUR = 0;
export const CALENDAR_END_HOUR = 24;
export const HOUR_ROW_HEIGHT = 72;
export const DAY_COLUMN_DEFAULT_WIDTH = 350;
export const DAY_COLUMN_MIN_WIDTH = 170;
export const DAY_COLUMN_MAX_WIDTH = 480;

export function parseTaskTimeParts(task) {
  if (task?.time_of_day) {
    const [hour, minute] = String(task.time_of_day).slice(0, 5).split(":").map(Number);
    return {
      hour: Number.isFinite(hour) ? hour : 9,
      minute: Number.isFinite(minute) ? minute : 0,
    };
  }

  if (task?.due_at) {
    const date = new Date(task.due_at);
    if (!Number.isNaN(date.getTime())) return { hour: date.getHours(), minute: date.getMinutes() };
  }

  return { hour: 9, minute: 0 };
}

export function formatHourLabel(hour) {
  if (hour === 24) return "12 AM";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    hour12: true,
  }).format(new Date(2026, 0, 1, hour, 0));
}

export function getTaskDurationMinutes(task) {
  if (task?.type === "one_time" && task?.due_at) return 90;
  if (task?.time_of_day) return 60;
  return 0;
}

export function getTaskLayout(task) {
  const { hour, minute } = parseTaskTimeParts(task);
  const duration = getTaskDurationMinutes(task);
  const isAllDay = !task?.time_of_day && !task?.due_at;

  if (isAllDay || duration <= 0) return { isAllDay: true, top: 0, height: 0 };

  const startMinutes = hour * 60 + minute;
  const clampedStart = Math.max(CALENDAR_START_HOUR * 60, startMinutes);
  const offsetMinutes = clampedStart - CALENDAR_START_HOUR * 60;
  const clippedDuration = Math.max(48, Math.min(duration, CALENDAR_END_HOUR * 60 - clampedStart));

  return {
    isAllDay: false,
    top: (offsetMinutes / 60) * HOUR_ROW_HEIGHT,
    height: (clippedDuration / 60) * HOUR_ROW_HEIGHT,
  };
}

export function buildTimedTaskColumns(tasks) {
  const layouts = tasks.map((task) => ({
    task,
    layout: getTaskLayout(task),
    column: 0,
    columnsCount: 1,
  }));

  layouts.sort((a, b) => {
    if (a.layout.top !== b.layout.top) return a.layout.top - b.layout.top;
    return b.layout.height - a.layout.height;
  });

  let index = 0;
  while (index < layouts.length) {
    const cluster = [layouts[index]];
    let clusterBottom = layouts[index].layout.top + layouts[index].layout.height;
    let nextIndex = index + 1;

    while (nextIndex < layouts.length && layouts[nextIndex].layout.top < clusterBottom) {
      cluster.push(layouts[nextIndex]);
      clusterBottom = Math.max(clusterBottom, layouts[nextIndex].layout.top + layouts[nextIndex].layout.height);
      nextIndex += 1;
    }

    const columns = [];
    cluster.forEach((item) => {
      let columnIndex = columns.findIndex((columnEnd) => item.layout.top >= columnEnd);
      if (columnIndex === -1) {
        columnIndex = columns.length;
        columns.push(item.layout.top + item.layout.height);
      } else {
        columns[columnIndex] = item.layout.top + item.layout.height;
      }
      item.column = columnIndex;
      item.columnsCount = columns.length;
    });

    cluster.forEach((item) => {
      item.columnsCount = columns.length;
    });

    index = nextIndex;
  }

  return layouts;
}

export function hexToRgba(hex, opacity) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length !== 7) return undefined;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function categoryTextColor(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length !== 7) return undefined;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.7 ? "#1f2937" : "#f8fafc";
}

export function getCardBorderWidth(task) {
  if (task?.difficulty === "hard") return "4px";
  if (task?.difficulty === "medium") return "3px";
  if (task?.difficulty === "easy") return "2px";
  return "1px";
}

export function getCardBorderColor(task, categoryColor) {
  if (!categoryColor) return undefined;
  if (task?.importance === "high") return hexToRgba(categoryColor, 0.8);
  if (task?.importance === "medium") return hexToRgba(categoryColor, 0.55);
  if (task?.importance === "low") return hexToRgba(categoryColor, 0.35);
  return hexToRgba(categoryColor, 0.45);
}
