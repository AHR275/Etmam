export const TASK_STATUSES = [
  "waiting",
  "progressing",
  "completed",
  "missed",
  "delayed",
  "overdued",
  "moved_from"
];

export const DEFAULT_TASK_STATUS = "waiting";

const ALLOWED_TRANSITIONS = {
  waiting: new Set(["waiting", "progressing", "completed", "missed", "delayed", "overdued"]),
  progressing: new Set(["waiting", "progressing", "completed", "missed", "delayed", "overdued"]),
  completed: new Set(["completed", "progressing", "waiting"]),
  missed: new Set(["missed", "delayed", "overdued", "progressing", "completed", "waiting"]),
  delayed: new Set(["delayed", "waiting", "progressing", "completed", "missed", "overdued"]),
  overdued: new Set(["overdued", "progressing", "completed", "missed", "delayed"]),
};

export function isValidTaskStatus(status) {
  return TASK_STATUSES.includes(status);
}

export function canTransitionTaskStatus(currentStatus, nextStatus) {
  if (!isValidTaskStatus(nextStatus)) return false;
  if (!currentStatus) return true;
  if (!isValidTaskStatus(currentStatus)) return false;
  return ALLOWED_TRANSITIONS[currentStatus]?.has(nextStatus) ?? false;
}

export function normalizeTaskStatusHistory(rows = []) {
  return rows.map((row) => ({
    status: row.status,
    status_date: row.status_date ?? row.date ?? null,
    compensationDate: row.compensationDate ?? row.compensation_date ?? null,
  }));
}

export function getLatestTaskStatusRecord(rows = []) {
  return normalizeTaskStatusHistory(rows)[0] ?? null;
}

export function getTaskStatusRecordForDate(rows = [], statusDate) {
  if (!statusDate) return null;
  return normalizeTaskStatusHistory(rows).find((row) => row.status_date === statusDate) ?? null;
}

export function getCompletedDatesFromStatusHistory(rows = []) {
  return normalizeTaskStatusHistory(rows)
    .filter((row) => row.status === "completed")
    .map((row) => ({
      completed_on: row.status_date,
      completed_at: row.changed_at,
    }))
    .sort((a, b) => String(a.completed_on).localeCompare(String(b.completed_on)));
}
