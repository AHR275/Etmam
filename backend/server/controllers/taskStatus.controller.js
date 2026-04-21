import pool from "../../shared/databases/db.js";
import {
  DEFAULT_TASK_STATUS,
  canTransitionTaskStatus,
  getLatestTaskStatusRecord,
  getTaskStatusRecordForDate,
  isValidTaskStatus,
  normalizeTaskStatusHistory,
} from "../services/taskStatus.service.js";

async function getOwnedTask(taskId, userId) {
  const result = await pool.query(
    `
    SELECT id, user_id, title
    FROM tasks
    WHERE id = $1 AND user_id = $2
    LIMIT 1
    `,
    [taskId, userId]
  );

  return result.rows[0] ?? null;
}

async function getStatusHistoryRows(taskId) {
  const result = await pool.query(
    `
    SELECT
      status,
      date::text AS status_date, 
      compensation_date::text as compensationDate
    FROM task_status_history
    WHERE task_id = $1
    ORDER BY date DESC
    `,
    [taskId]
  );

  return result.rows;
}

export async function createTaskStatusHistoryEntry(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;
    const nextStatus = String(req.body?.status || "").trim();
    const requestedDate = String(req.body?.date || "").trim();
    const compensationDate = req.body?.compensationDate||null;


    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid status date",
      });
    }

    if (!isValidTaskStatus(nextStatus)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid task status",
      });
    }

    const task = await getOwnedTask(taskId, userId);
    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }

    const currentRows = await getStatusHistoryRows(taskId);
    const currentStatusForRequestedDate =
      getTaskStatusRecordForDate(currentRows, requestedDate)?.status ?? null;

    // if (!canTransitionTaskStatus(currentStatusForRequestedDate, nextStatus)) {
    //   return res.status(409).json({
    //     ok: false,
    //     message: `Cannot change task status from ${currentStatusForRequestedDate} to ${nextStatus}`,
    //   });
    // }

    const result = await pool.query(
      `
      INSERT INTO task_status_history (task_id, status, date,compensation_date)
      VALUES ($1, $2::task_status, $3::date , $4::date)
      ON CONFLICT (task_id, date)
      DO UPDATE SET
        status = EXCLUDED.status
      RETURNING
        task_id,
        status,
        date::text AS status_date,
        compensation_date::text 
      `,
      [taskId, nextStatus, requestedDate ,compensationDate]
    );

    const nextRows = await getStatusHistoryRows(taskId);
    const latestStatus =
      getLatestTaskStatusRecord(nextRows) ?? {
        status: DEFAULT_TASK_STATUS,
        status_date: null,
        compensationDate: null,
      };

    return res.status(201).json({
      ok: true,
      taskId,
      statusEntry: result.rows[0],
      latestStatus,
    });
  } catch (error) {
    console.error("create task status history entry error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to update task status",
    });
  }
}

export async function getTaskStatusHistory(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;

    const task = await getOwnedTask(taskId, userId);
    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }

    const rows = await getStatusHistoryRows(taskId);

    return res.json({
      ok: true,
      taskId,
      history: normalizeTaskStatusHistory(rows),
    });
  } catch (error) {
    console.error("get task status history error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to load task status history",
    });
  }
}

export async function getTaskLatestStatus(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;

    const task = await getOwnedTask(taskId, userId);
    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }

    const rows = await getStatusHistoryRows(taskId);
    const latestStatus = getLatestTaskStatusRecord(rows) ?? {
      status: DEFAULT_TASK_STATUS,
      status_date: null,
      changed_at: null,
    };

    return res.json({
      ok: true,
      taskId,
      latestStatus,
    });
  } catch (error) {
    console.error("get task latest status error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to load latest task status",
    });
  }
}
