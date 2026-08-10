import pool from "../../shared/databases/db.js";


export function parsePositiveInteger(value, fallback) {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}


export function mapTaskRow(row) {
  return {
    ...row, 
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


export async function createTaskPlanRelation(client, taskId, planId) {
  if (!taskId || !planId) {
    throw createServiceError("Task ID and Plan ID are required", 400);
  }

  await client.query(
    `
    INSERT INTO plan_tasks (
      task_id,
      plan_id
    )
    VALUES ($1, $2)
    ON CONFLICT (task_id, plan_id)
    DO NOTHING
    `,
    [
      taskId,
      planId
    ]
  );
}

export async function createTaskTeamRelation(client, taskId, teamId , assign_by ,assign_to) {
  if (!taskId || !teamId) {
    throw createServiceError("Task ID and Team ID are required", 400);
  }

  await client.query(
    `
    INSERT INTO task_assignments (
      task_id,
      team_id, 
      assigned_by , 
      assigned_to 
    )
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (task_id, team_id)
    DO NOTHING
    `,
    [
      taskId,
      teamId, 
      assign_by, 
      assign_to 

    ]
  );
}




export async function getTaskStatusHistoryMap(taskIds = []) {
  if (!Array.isArray(taskIds) || taskIds.length === 0) {
    return new Map();
  }

  const result = await pool.query(
    `
    SELECT
      tsh.task_id,
      tsh.status,
      tsh.date::text AS status_date,
      tsh.compensation_date::text AS "compensationDate"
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

export async function getTaskSubTasks(userId, taskIds = []) {
  if (!userId || !Array.isArray(taskIds) || taskIds.length === 0) {
    return new Map();
  }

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

export async function getTaskAttachments(userId, taskIds = []) {
  if (!userId || !Array.isArray(taskIds) || taskIds.length === 0) {
    return new Map();
  }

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

export async function hydrateTasks(userId, taskRows = []) {
  if (!userId || !Array.isArray(taskRows) || taskRows.length === 0) {
    return [];
  }

  const taskIds = taskRows.map((task) => task.id);

  const [statusHistoryMap, subTasksByTaskId, attachmentsByTaskId] =
    await Promise.all([
      getTaskStatusHistoryMap(taskIds),
      getTaskSubTasks(userId, taskIds),
      getTaskAttachments(userId, taskIds),
    ]);

  return taskRows.map((task) => {
    const statusHistory = normalizeTaskStatusHistory(
      statusHistoryMap.get(task.id) ?? []
    );

    const latestStatus =
      getLatestTaskStatusRecord(statusHistory) ?? {
        status: DEFAULT_TASK_STATUS,
        status_date: null,
        compensationDate: null,
      };

    return {
      ...task,
      latestStatus,
      statusHistory,
      completedDates: getCompletedDatesFromStatusHistory(statusHistory),
      subTasks: subTasksByTaskId.get(task.id) ?? [],
      attachments: attachmentsByTaskId.get(task.id) ?? [],
    };
  });
}

export async function hydrateSingleTask(userId, taskId) {
  if (!userId || !taskId) return null;

  const result = await pool.query(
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
      t.updated_at,

      CASE
        WHEN t.scope = 'team' THEN
          json_build_object(
            'type', 'team',
            'id', tm.id,
            'name', tm.name
          )

        WHEN t.scope = 'plan' THEN
          json_build_object(
            'type', 'plan',
            'id', p.id,
            'name', p.title
          )

        ELSE
          json_build_object(
            'type', 'personal'
          )
      END AS scope

    FROM tasks t

    LEFT JOIN task_assignments tt
      ON tt.task_id = t.id
      AND t.scope = 'team'

    LEFT JOIN teams tm
      ON tm.id = tt.team_id

    LEFT JOIN plan_tasks pt
      ON pt.task_id = t.id
      AND t.scope = 'plan'

    LEFT JOIN plans p
      ON p.id = pt.plan_id

    WHERE t.id = $1
      AND t.user_id = $2

    LIMIT 1
    `,
    [taskId, userId]
  );

  if (!result.rows.length) return null;

  const [task] = await hydrateTasks(userId, result.rows);
  return task;
}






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
