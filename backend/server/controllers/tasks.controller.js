import pool from "../../shared/databases/db.js";
import {
  DEFAULT_TASK_STATUS,
  getCompletedDatesFromStatusHistory,
  getLatestTaskStatusRecord,
  isValidTaskStatus,
  normalizeTaskStatusHistory,
} from "../services/taskStatus.service.js";

function mapTaskRow(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    category_id: row.category_id,
    title: row.title,
    description: row.description,
    difficulty: row.difficulty,
    importance: row.importance,
    type: row.type,
    due_at: row.due_at,
    time_of_day: row.time_of_day,
    recurrence_frequency: row.recurrence_frequency,
    recurrence_interval: row.recurrence_interval,
    recurrence_by_weekday: row.recurrence_by_weekday,
    recurrence_by_monthday: row.recurrence_by_monthday,
    recurrence_start_date: row.recurrence_start_date,
    recurrence_end_date: row.recurrence_end_date,
    recurrence_anchor_date: row.recurrence_anchor_date,
    reminder_enabled: row.reminder_enabled,
    reminder_before_minutes: row.reminder_before_minutes,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function getTaskStatusHistoryMap(taskIds = []) {
  if (!taskIds.length) return new Map();

  const result = await pool.query(
    `
    SELECT
      tsh.task_id,
      tsh.status,
      tsh.date::text AS status_date , 
      tsh.compensation_date::text as compensationDate
    FROM task_status_history tsh
    WHERE tsh.task_id = ANY($1::uuid[])
    ORDER BY tsh.date DESC
    `,
    [taskIds]
  );

  const statusHistoryMap = new Map();
  for (const row of result.rows) {
    if (!statusHistoryMap.has(row.task_id)) {
      statusHistoryMap.set(row.task_id, []);
    }

    statusHistoryMap.get(row.task_id).push({
      status: row.status,
      status_date: row.status_date,
      compensationDate: row.compensationDate,
    });
  }

  return statusHistoryMap;
}

async function getTaskSubTasks(userId, taskIds = []) {
  if (!taskIds.length) return new Map();

  const [subTasksResult, subTaskCompletionsResult] = await Promise.all([
    pool.query(
      `
      SELECT
        st.id,
        st.title,
        st.description,
        st.task_id,
        st.created_at
      FROM sub_tasks st
      JOIN tasks t ON t.id = st.task_id
      WHERE t.user_id = $1
        AND st.task_id = ANY($2::uuid[])
      ORDER BY st.created_at ASC
      `,
      [userId, taskIds]
    ),
    pool.query(
      `
      SELECT
        stc.sub_task_id,
        stc.completed_on::text AS completed_on,
        stc.completed_at
      FROM sub_task_completions stc
      JOIN sub_tasks st ON st.id = stc.sub_task_id
      JOIN tasks t ON t.id = st.task_id
      WHERE t.user_id = $1
        AND st.task_id = ANY($2::uuid[])
      ORDER BY stc.completed_on ASC
      `,
      [userId, taskIds]
    ),
  ]);

  const completionsBySubTaskId = new Map();
  for (const row of subTaskCompletionsResult.rows) {
    if (!completionsBySubTaskId.has(row.sub_task_id)) {
      completionsBySubTaskId.set(row.sub_task_id, []);
    }

    completionsBySubTaskId.get(row.sub_task_id).push({
      completed_on: row.completed_on,
      completed_at: row.completed_at,
    });
  }

  const subTasksByTaskId = new Map();
  for (const row of subTasksResult.rows) {
    if (!subTasksByTaskId.has(row.task_id)) {
      subTasksByTaskId.set(row.task_id, []);
    }

    subTasksByTaskId.get(row.task_id).push({
      id: row.id,
      title: row.title,
      description: row.description,
      task_id: row.task_id,
      completedDates: completionsBySubTaskId.get(row.id) ?? [],
    });
  }

  return subTasksByTaskId;
}

async function getTaskAttachments(userId, taskIds = []) {
  if (!taskIds.length) return new Map();

  const result = await pool.query(
    `
    SELECT
      tf.id,
      tf.task_id,
      tf.object_key,
      tf.file_name,
      tf.mime_type,
      tf.file_size,
      tf.public_url,
      tf.created_at
    FROM tasks_files tf
    JOIN tasks t ON t.id = tf.task_id
    WHERE t.user_id = $1
      AND tf.task_id = ANY($2::uuid[])
    ORDER BY tf.created_at ASC
    `,
    [userId, taskIds]
  );

  const attachmentsByTaskId = new Map();
  for (const row of result.rows) {
    if (!attachmentsByTaskId.has(row.task_id)) {
      attachmentsByTaskId.set(row.task_id, []);
    }

    attachmentsByTaskId.get(row.task_id).push({
      id: row.id,
      task_id: row.task_id,
      object_key: row.object_key,
      file_name: row.file_name,
      mime_type: row.mime_type,
      file_size: row.file_size,
      public_url: row.public_url,
      created_at: row.created_at,
    });
  }

  return attachmentsByTaskId;
}

async function hydrateTasks(userId, taskRows = []) {
  if (!taskRows.length) return [];

  const taskIds = taskRows.map((task) => task.id);

  const [statusHistoryMap, subTasksByTaskId, attachmentsByTaskId] = await Promise.all([
    getTaskStatusHistoryMap(taskIds),
    getTaskSubTasks(userId, taskIds),
    getTaskAttachments(userId, taskIds),
  ]);

  return taskRows.map((task) => {
    const statusHistory = normalizeTaskStatusHistory(statusHistoryMap.get(task.id) ?? []);
    const latestStatus =
      getLatestTaskStatusRecord(statusHistory) ?? {
        status: DEFAULT_TASK_STATUS,
        status_date: null,
        compensationDate:  null,
      };

    return {
      ...mapTaskRow(task),
      latestStatus,
      statusHistory,
      completedDates: getCompletedDatesFromStatusHistory(statusHistory),
      subTasks: subTasksByTaskId.get(task.id) ?? [],
      attachments: attachmentsByTaskId.get(task.id) ?? [],
    };
  });
}

async function hydrateSingleTask(userId, taskId) {
  const result = await pool.query(
    `
    SELECT
      id,
      user_id,
      category_id,
      title,
      description,
      difficulty,
      importance,
      type,
      due_at,
      time_of_day,
      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      recurrence_start_date,
      recurrence_end_date,
      recurrence_anchor_date,
      reminder_enabled,
      reminder_before_minutes,
      created_at,
      updated_at
    FROM tasks
    WHERE id = $1 AND user_id = $2
    LIMIT 1
    `,
    [taskId, userId]
  );

  if (!result.rows.length) return null;

  const [task] = await hydrateTasks(userId, result.rows);
  return task;
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export async function createTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const {
      title,
      description,
      difficulty,
      importance,
      category_id,
      type,
      due_at,
      time_of_day,
      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      recurrence_start_date,
      recurrence_end_date,
      recurrence_anchor_date,
      reminder,
      initial_status,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        error: "Task title is required",
      });
    }

    if (initial_status && !isValidTaskStatus(initial_status)) {
      return res.status(400).json({
        error: "Invalid initial task status",
      });
    }

    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO tasks (
        user_id,
        category_id,
        title,
        description,
        difficulty,
        importance,
        type,
        due_at,
        time_of_day,
        recurrence_frequency,
        recurrence_interval,
        recurrence_by_weekday,
        recurrence_by_monthday,
        recurrence_start_date,
        recurrence_end_date,
        recurrence_anchor_date,
        reminder_enabled,
        reminder_before_minutes
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,
        $10,$11,$12,$13,$14,$15,$16,$17,$18
      )
      RETURNING id
      `,
      [
        userId,
        category_id,
        String(title).trim(),
        description ?? null,
        difficulty,
        importance,
        type,
        due_at ?? null,
        time_of_day ?? null,
        recurrence_frequency ?? null,
        recurrence_interval ?? 0,
        recurrence_by_weekday ?? null,
        recurrence_by_monthday ?? null,
        recurrence_start_date ?? null,
        recurrence_end_date ?? null,
        recurrence_anchor_date ?? null,
        reminder?.enabled ?? false,
        reminder?.enabled ? Number(reminder.before_minutes) : null,
      ]
    );

    const createdTaskId = result.rows[0].id;

    await client.query(
      `
      INSERT INTO task_status_history (task_id, status, date)
      VALUES ($1, $2::task_status, CURRENT_DATE)
      ON CONFLICT (task_id, date)
      DO UPDATE SET
        status = EXCLUDED.status
      `,
      [createdTaskId, initial_status || DEFAULT_TASK_STATUS]
    );

    await client.query("COMMIT");

    const task = await hydrateSingleTask(userId, createdTaskId);
    return res.status(201).json({ task });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create task error:", error);
    return res.status(500).json({
      error: "Failed to create task",
      detail: error.message,
      code: error.code,
    });
  } finally {
    client.release();
  }
}

export async function getTasks(req, res) {
  try {
    const userId = req.user?.userId;
    const statusFilter = req.query?.status ? String(req.query.status).trim() : "";
    const ownerFilter = req.query?.owner ? String(req.query.owner).trim() : "";
    const shouldPaginate =
      req.query.page !== undefined ||
      req.query.perPage !== undefined ||
      statusFilter !== "" ||
      ownerFilter !== "";

    const page = parsePositiveInteger(req.query.page, 1);
    const perPage = Math.min(parsePositiveInteger(req.query.perPage, 12), 100);

    if (statusFilter && !isValidTaskStatus(statusFilter)) {
      return res.status(400).json({
        error: "Invalid task status filter",
      });
    }

    const params = [userId];
    const conditions = ["t.user_id = $1"];

    if (ownerFilter) {
      params.push(ownerFilter);
      conditions.push(`t.user_id = $${params.length}`);
    }

    if (statusFilter) {
      params.push(statusFilter);
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM LATERAL (
            SELECT tsh.status
            FROM task_status_history tsh
            WHERE tsh.task_id = t.id
            ORDER BY tsh.date DESC
            LIMIT 1
          ) latest_status
          WHERE latest_status.status = $${params.length}::task_status
        )
      `);
    }

    const whereClause = conditions.join(" AND ");

    let total = null;
    if (shouldPaginate) {
      const countResult = await pool.query(
        `
        SELECT COUNT(*)::int AS total
        FROM tasks t
        WHERE ${whereClause}
        `,
        params
      );
      total = countResult.rows[0]?.total ?? 0;
    }

    const rowsParams = [...params];
    let paginationClause = "";
    if (shouldPaginate) {
      rowsParams.push(perPage, (page - 1) * perPage);
      paginationClause = `LIMIT $${rowsParams.length - 1} OFFSET $${rowsParams.length}`;
    }

    const tasksResult = await pool.query(
      `
      SELECT
        t.id,
        t.user_id,
        t.category_id,
        t.title,
        t.description,
        t.difficulty,
        t.importance,
        t.type,
        t.due_at,
        t.time_of_day,
        t.recurrence_frequency,
        t.recurrence_interval,
        t.recurrence_by_weekday,
        t.recurrence_by_monthday,
        t.recurrence_start_date,
        t.recurrence_end_date,
        t.recurrence_anchor_date,
        t.reminder_enabled,
        t.reminder_before_minutes,
        t.created_at,
        t.updated_at
      FROM tasks t
      WHERE ${whereClause}
      ORDER BY t.time_of_day NULLS LAST, t.created_at ASC
      ${paginationClause}
      `,
      rowsParams
    );

    const items = await hydrateTasks(userId, tasksResult.rows);

    if (!shouldPaginate) {
      return res.json(items);
    }

    return res.json({
      items,
      pagination: {
        page,
        perPage,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    return res.status(500).json({
      error: "Failed to get tasks",
      detail: error.message,
      code: error.code,
    });
  }
}

export async function getTaskById(req, res) {
  try {
    const task = await hydrateSingleTask(req.user?.userId, req.params.id);

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    return res.json({ task });
  } catch (error) {
    console.error("Get task by id error:", error);
    return res.status(500).json({
      error: "Failed to get task",
      detail: error.message,
      code: error.code,
    });
  }
}

export async function updateTask(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.query;
    const {
      title,
      description,
      difficulty,
      importance,
      category_id,
      type,
      due_at,
      time_of_day,
      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      recurrence_start_date,
      recurrence_end_date,
      recurrence_anchor_date,
      reminder,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        error: "Task title is required",
      });
    }

    const result = await pool.query(
      `
      UPDATE tasks SET
        title = $1,
        description = $2,
        difficulty = $3,
        importance = $4,
        type = $5,
        due_at = $6,
        time_of_day = $7,
        recurrence_frequency = $8,
        recurrence_interval = $9,
        recurrence_by_weekday = $10,
        recurrence_by_monthday = $11,
        recurrence_start_date = $12,
        recurrence_anchor_date = $13,
        reminder_enabled = $14,
        reminder_before_minutes = $15::int,
        category_id = $16,
        recurrence_end_date = $17,
        updated_at = NOW()
      WHERE id = $18 AND user_id = $19
      RETURNING id
      `,
      [
        String(title).trim(),
        description ?? null,
        difficulty,
        importance,
        type,
        due_at ?? null,
        time_of_day ?? null,
        recurrence_frequency ?? null,
        recurrence_interval ?? 0,
        recurrence_by_weekday ?? null,
        recurrence_by_monthday ?? null,
        recurrence_start_date ?? null,
        recurrence_anchor_date ?? null,
        reminder?.enabled ?? false,
        reminder?.enabled ? Number(reminder.before_minutes) : null,
        category_id,
        recurrence_end_date ?? null,
        id,
        userId,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    const task = await hydrateSingleTask(userId, id);
    return res.status(200).json({ task });
  } catch (error) {
    console.error("Update task error:", error);
    return res.status(500).json({
      error: "Failed to update task",
      detail: error.message,
      code: error.code,
    });
  }
}

export async function deleteTask(req, res) {
  try {
    const { id } = req.query;
    const userId = req.user?.userId;

    const result = await pool.query(
      `
      DELETE FROM tasks
      WHERE id = $1 AND user_id = $2
      RETURNING id, title
      `,
      [id, userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    return res.status(200).json({
      task: result.rows[0],
    });
  } catch (error) {
    console.error("Delete task error:", error);
    return res.status(500).json({
      error: "Failed to delete task",
      detail: error.message,
      code: error.code,
    });
  }
}
