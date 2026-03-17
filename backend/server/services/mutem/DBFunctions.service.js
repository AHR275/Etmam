
export async function getUserInfo(client, userId) {
  const { rows } = await client.query(
    `
    SELECT id, name, username, streak_current, streak_best
    FROM users
    WHERE id = $1
    LIMIT 1
    `,
    [userId]
  );

  return rows[0] || null;
}

export async function getUserCategories(client, userId) {
  const { rows } = await client.query(
    `
    SELECT id, name, color
    FROM categories
    WHERE user_id = $1
    ORDER BY id DESC
    `,
    [userId]
  );

  return rows;
}

export async function getUserTasks(client, userId) {
  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.title,
      t.description,
      t.importance,
      t.type,
      t.due_at,
      t.recurrence_start_date,
      t.recurrence_end_date,
      c.name AS category_name,
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object(
            'completed_on', tc.completed_on
          )
        ) FILTER (WHERE tc.completed_on IS NOT NULL),
        '[]'::json
      ) AS completed_dates
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN task_completions tc ON tc.task_id = t.id
    WHERE t.user_id = $1
    GROUP BY t.id, c.name
    ORDER BY t.id DESC
    `,
    [userId]
  );

  return rows;
}

export async function getRecentDailyEvaluation(client, userId) {
  const { rows } = await client.query(
    `
    SELECT *
    FROM tasks_daily_evaluation
    WHERE user_id = $1
    ORDER BY updated_at DESC
    LIMIT 7
    `,
    [userId]
  );

  return rows;
}

export async function createCategory(client, { userId, name, color }) {
  const { rows } = await client.query(
    `
    INSERT INTO categories (user_id, name, color)
    VALUES ($1, $2, $3)
    RETURNING id, name, color
    `,
    [userId, name, color]
  );

  return rows[0];
}

export async function createTask(
  client,
  {
    userId,
    categoryId,
    name,
    description,
    importance,
    difficulty,
    type,
    dueAt,
    reminderEnabled,
    reminderBeforeMinutes,
    recurrenceFrequency,
    recurrenceInterval,
    recurrenceByWeekday,
    recurrenceByMonthday,
  }
) {
  const { rows } = await client.query(
    `
    INSERT INTO tasks (
      user_id,
      category_id,
      title,
      description,
      difficulty,
      importance,
      status,
      type,
      due_at,
      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      reminder_before_minutes,
      reminder_enabled
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, 'active', $7, $8, $9, $10, $11, $12, $13, $14
    )
    RETURNING *
    `,
    [
      userId,
      categoryId,
      name,
      description,
      difficulty || "medium",
      importance || "medium",
      type,
      dueAt,
      recurrenceFrequency,
      recurrenceInterval,
      recurrenceByWeekday?.length ? recurrenceByWeekday : null,
      recurrenceByMonthday?.length ? recurrenceByMonthday : null,
      reminderBeforeMinutes,
      reminderEnabled ?? false,
    ]
  );

  return rows[0];
}

export async function createSubTask(client, { taskId, name }) {
  const { rows } = await client.query(
    `
    INSERT INTO sub_tasks (task_id, title)
    VALUES ($1, $2)
    RETURNING id, task_id, title
    `,
    [taskId, name]
  );

  return rows[0];
}

export async function getTaskById(client, taskId) {
  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.title,
      t.description,
      t.importance,
      t.type,
      t.due_at,
      c.name AS category_name
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE t.id = $1
    LIMIT 1
    `,
    [taskId]
  );

  return rows[0] || null;
}