import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_TASK_STATUS,
  TASK_STATUSES,
  canTransitionTaskStatus,
  getCompletedDatesFromStatusHistory,
  getLatestTaskStatusRecord,
  getTaskStatusRecordForDate,
  isValidTaskStatus,
} from "./taskStatus.service.js";

test("task statuses expose a default status", () => {
  assert.equal(DEFAULT_TASK_STATUS, "waiting");
  assert.ok(TASK_STATUSES.includes(DEFAULT_TASK_STATUS));
});

test("validates known task statuses", () => {
  assert.equal(isValidTaskStatus("completed"), true);
  assert.equal(isValidTaskStatus("missed"), true);
  assert.equal(isValidTaskStatus("unknown"), false);
});

test("allows supported transitions", () => {
  assert.equal(canTransitionTaskStatus("waiting", "progressing"), true);
  assert.equal(canTransitionTaskStatus("missed", "delayed"), true);
  assert.equal(canTransitionTaskStatus("completed", "delayed"), false);
  assert.equal(canTransitionTaskStatus(null, "waiting"), true);
});

test("derives latest status and done dates from history rows", () => {
  const rows = [
    { status: "completed", date: "2026-04-12" },
    { status: "progressing", date: "2026-04-11" },
  ];

  assert.deepEqual(getLatestTaskStatusRecord(rows), {
    status: "completed",
    status_date: "2026-04-12",
    changed_at: null,
  });
  assert.deepEqual(getTaskStatusRecordForDate(rows, "2026-04-11"), {
    status: "progressing",
    status_date: "2026-04-11",
    changed_at: null,
  });
  assert.deepEqual(getCompletedDatesFromStatusHistory(rows), [
    { completed_on: "2026-04-12", completed_at: null },
  ]);
});
