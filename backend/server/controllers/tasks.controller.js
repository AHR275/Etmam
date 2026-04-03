import pool from "../../shared/databases/db.js";
// import ENV from "../../shared/config.js";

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
  };
}

export async function createTask(req, res) {
  try {
    const user_id = req.user?.userId;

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

    const result = await pool.query(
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
      RETURNING *
      `,
      [
        user_id,
        category_id,
        title,
        description,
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

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create task error:", error);
    return res.status(500).json({
      error: "Failed to create task",
      detail: error.message,
      code: error.code,
    });
  }
}

export async function getTasks(req, res) {
  try {
    const user_id = req.user?.userId;

    const tasksResult = await pool.query(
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
        reminder_before_minutes
      FROM tasks
      WHERE user_id = $1
      ORDER BY time_of_day NULLS LAST, created_at ASC
      `,
      [user_id]
    );

    const tasks = tasksResult.rows;
    if (!tasks.length) return res.json([]);

    const taskIds = tasks.map((task) => task.id);

    const [taskCompletionsResult, subTasksResult, attachmentsResult] = await Promise.all([
      pool.query(
        `
        SELECT
          tc.task_id,
          tc.completed_on::text AS completed_on,
          tc.completed_at
        FROM task_completions tc
        WHERE tc.task_id = ANY($1::uuid[])
        ORDER BY tc.completed_on ASC
        `,
        [taskIds]
      ),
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
        [user_id, taskIds]
      ),
      pool.query(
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
        [user_id, taskIds]
      ),
    ]);

    const subTaskIds = subTasksResult.rows.map((subTask) => subTask.id);

    let subTaskCompletionsRows = [];
    if (subTaskIds.length) {
      const subTaskCompletionsResult = await pool.query(
        `
        SELECT
          stc.sub_task_id,
          stc.completed_on::text AS completed_on,
          stc.completed_at
        FROM sub_task_completions stc
        WHERE stc.sub_task_id = ANY($1::uuid[])
        ORDER BY stc.completed_on ASC
        `,
        [subTaskIds]
      );

      subTaskCompletionsRows = subTaskCompletionsResult.rows;
    }

    const completionsByTaskId = new Map();
    for (const row of taskCompletionsResult.rows) {
      if (!completionsByTaskId.has(row.task_id)) {
        completionsByTaskId.set(row.task_id, []);
      }
      completionsByTaskId.get(row.task_id).push({
        completed_on: row.completed_on,
        completed_at: row.completed_at,
      });
    }

    const completionsBySubTaskId = new Map();
    for (const row of subTaskCompletionsRows) {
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
      const subTask = {
        id: row.id,
        title: row.title,
        description: row.description,
        task_id: row.task_id,
        completedDates: completionsBySubTaskId.get(row.id) ?? [],
      };

      if (!subTasksByTaskId.has(row.task_id)) {
        subTasksByTaskId.set(row.task_id, []);
      }
      subTasksByTaskId.get(row.task_id).push(subTask);
    }

    const attachmentsByTaskId = new Map();
    for (const row of attachmentsResult.rows) {
      const file = {
        id: row.id,
        task_id: row.task_id,
        object_key: row.object_key,
        file_name: row.file_name,
        mime_type: row.mime_type,
        file_size: row.file_size,
        public_url: row.public_url,
        created_at: row.created_at,
      };

      if (!attachmentsByTaskId.has(row.task_id)) {
        attachmentsByTaskId.set(row.task_id, []);
      }
      attachmentsByTaskId.get(row.task_id).push(file);
    }

    const fullTasks = tasks.map((task) => ({
      ...mapTaskRow(task),
      completedDates: completionsByTaskId.get(task.id) ?? [],
      subTasks: subTasksByTaskId.get(task.id) ?? [],
      attachments: attachmentsByTaskId.get(task.id) ?? [],
    }));

    return res.json(fullTasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    return res.status(500).json({
      error: "Failed to get tasks",
      detail: error.message,
      code: error.code,
    });
  }
}

export async function updateTask(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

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
        recurrence_end_date = $17
      WHERE id = $18 AND user_id = $19
      RETURNING *
      `,
      [
        title,
        description,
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

    return res.status(200).json(result.rows[0]);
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
    const { id } = req.params;
    const user_id = req.user?.userId;

    const result = await pool.query(
      `
      DELETE FROM tasks
      WHERE id = $1 AND user_id = $2
      RETURNING *
      `,
      [id, user_id]
    );

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Delete task error:", error);
    return res.status(500).json({
      error: "Failed to delete task",
      detail: error.message,
      code: error.code,
    });
  }
}
