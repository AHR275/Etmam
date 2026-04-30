import pool from "../../shared/databases/db.js";

export async function getDailyEvaluationByUser({ userId, from, to }) {
  if (!from || !to) {
    return [];
  }

  const result = await pool.query(
    `
    SELECT
      day,
      total_due_tasks,
      total_done_tasks,
      status
    FROM tasks_daily_evaluation
    WHERE user_id = $1
      AND day BETWEEN $2::date AND $3::date
    ORDER BY day ASC
    `,
    [userId, from, to]
  );

  return result.rows;
}

export async function getCategoryEvaluationByUser(userId) {
  const result = await pool.query(
    `
    SELECT
      c.id AS category_id,
      c.name,
      c.color,
      tce.total_due_tasks,
      tce.total_done_tasks
    FROM categories c
    JOIN tasks_category_evaluation tce
      ON tce.category_id = c.id
    WHERE c.user_id = $1
    ORDER BY c.created_at ASC
    `,
    [userId]
  );

  return result.rows;
}