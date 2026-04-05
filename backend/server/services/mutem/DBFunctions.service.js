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

export async function getDashboardCategories(client, userId) {
  const { rows } = await client.query(
    `
    SELECT id, name, color
    FROM categories
    WHERE user_id = $1
    ORDER BY created_at DESC, id DESC
    `,
    [userId]
  );

  return rows;
}

export async function getDashboardTasks(client, userId) {
  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.title,
      t.description,
      t.importance,
      t.difficulty,
      t.type,
      t.due_at,
      t.time_of_day,
      t.recurrence_frequency,
      t.recurrence_interval,
      t.recurrence_by_weekday,
      t.recurrence_by_monthday,
      t.recurrence_start_date,
      t.recurrence_end_date,
      c.id AS category_id,
      c.name AS category_name,
      c.color AS category_color,
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object('completed_on', tc.completed_on)
        ) FILTER (WHERE tc.completed_on IS NOT NULL),
        '[]'::json
      ) AS completed_dates
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN task_completions tc ON tc.task_id = t.id
    WHERE t.user_id = $1
    GROUP BY t.id, c.id, c.name, c.color
    ORDER BY t.created_at DESC, t.id DESC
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

export async function getOwnedPlanForMutem(client, userId, planId) {
  const { rows } = await client.query(
    `
    SELECT id, user_id, title, description, status, updated_at, created_at
    FROM plans
    WHERE id = $1 AND user_id = $2
    LIMIT 1
    `,
    [planId, userId]
  );

  return rows[0] || null;
}

export async function getPlanCategoriesForMutem(client, planId) {
  const { rows } = await client.query(
    `
    SELECT id, name, color
    FROM plan_categories
    WHERE plan_id = $1
    ORDER BY created_at DESC, id DESC
    `,
    [planId]
  );

  return rows;
}

export async function getPlanTasksForMutem(client, planId) {
  const { rows } = await client.query(
    `
    SELECT
      pt.id,
      pt.title,
      pt.description,
      pt.importance,
      pt.difficulty,
      pt.type,
      pt.due_at,
      pt.time_of_day,
      pt.recurrence_frequency,
      pt.recurrence_interval,
      pt.recurrence_by_weekday,
      pt.recurrence_by_monthday,
      pt.recurrence_start_date,
      pt.recurrence_end_date,
      pt.is_applied,
      pc.id AS category_id,
      pc.name AS category_name,
      pc.color AS category_color,
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object('completed_on', ptc.completed_on)
        ) FILTER (WHERE ptc.completed_on IS NOT NULL),
        '[]'::json
      ) AS completed_dates
    FROM plan_tasks pt
    LEFT JOIN plan_categories pc ON pc.id = pt.category_id
    LEFT JOIN plan_task_completions ptc ON ptc.task_id = pt.id
    WHERE pt.plan_id = $1
    GROUP BY pt.id, pc.id, pc.name, pc.color
    ORDER BY pt.created_at DESC, pt.id DESC
    `,
    [planId]
  );

  return rows;
}

export async function getPlanNotesForMutem(client, planId) {
  const { rows } = await client.query(
    `
    SELECT id, title, content, created_at, updated_at
    FROM plan_notes
    WHERE plan_id = $1
    ORDER BY updated_at DESC, created_at DESC
    LIMIT 10
    `,
    [planId]
  );

  return rows;
}

export async function createDashboardCategory(client, { userId, name, color }) {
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

export async function createDashboardTask(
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

export async function createDashboardSubTask(client, { taskId, name }) {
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

export async function getDashboardTaskById(client, taskId) {
  const { rows } = await client.query(
    `
    SELECT
      t.*,
      c.name AS category_name,
      c.color AS category_color
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE t.id = $1
    LIMIT 1
    `,
    [taskId]
  );

  return rows[0] || null;
}

export async function createPlanCategoryEntity(client, { planId, name, color }) {
  const { rows } = await client.query(
    `
    INSERT INTO plan_categories (plan_id, name, color)
    VALUES ($1, $2, $3)
    RETURNING id, plan_id, name, color, created_at
    `,
    [planId, name, color]
  );

  return rows[0];
}

export async function createPlanTaskEntity(
  client,
  {
    planId,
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
    INSERT INTO plan_tasks (
      plan_id,
      user_id,
      category_id,
      title,
      description,
      difficulty,
      importance,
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
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
    )
    RETURNING *
    `,
    [
      planId,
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

export async function createPlanSubTaskEntity(client, { taskId, name }) {
  const { rows } = await client.query(
    `
    INSERT INTO plan_sub_tasks (plan_task_id, title)
    VALUES ($1, $2)
    RETURNING id, plan_task_id, title, created_at
    `,
    [taskId, name]
  );

  return rows[0];
}

export async function getPlanTaskByIdForMutem(client, taskId) {
  const { rows } = await client.query(
    `
    SELECT
      pt.*,
      pc.name AS category_name,
      pc.color AS category_color
    FROM plan_tasks pt
    LEFT JOIN plan_categories pc ON pc.id = pt.category_id
    WHERE pt.id = $1
    LIMIT 1
    `,
    [taskId]
  );

  return rows[0] || null;
}

export async function createPlanNoteEntity(client, { planId, title, content }) {
  const { rows } = await client.query(
    `
    INSERT INTO plan_notes (plan_id, title, content)
    VALUES ($1, $2, $3)
    RETURNING *
    `,
    [planId, title || null, content]
  );

  return rows[0];
}
