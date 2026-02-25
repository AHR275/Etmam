import pool from "../shared/databases/db.js";

// Takes output of getTodayTasks(user, prevDate) and updates tasks_category_evaluation

export default async function CategoryEvaluation( todayTasks) {
  // todayTasks = { one, daily, weekly, monthly }
  // each of these has: { dueTasks: [{id, category_id}], missedTasks: [{id, category_id}] }

  const allBuckets = [todayTasks.one, todayTasks.daily, todayTasks.weekly, todayTasks.monthly];

  // Map<categoryId, { due: number, done: number }>
  const categoryAgg = new Map();

  const add = (categoryId, dueInc, doneInc) => {
    if (!categoryId) return; // ignore null categories (or handle as "uncategorized" if you want)
    const cur = categoryAgg.get(categoryId) || { due: 0, done: 0 };
    cur.due += dueInc;
    cur.done += doneInc;
    categoryAgg.set(categoryId, cur);
  };

  for (const bucket of allBuckets) {
    const dueTasks = bucket?.dueTasks || [];
    const missedTasks = bucket?.missedTasks || [];

    // Build a Set of missed task IDs for O(1) lookup
    const missedIds = new Set(missedTasks.map((t) => t.id));

    for (const t of dueTasks) {
      // due always increments by 1
      const isMissed = missedIds.has(t.id);
      add(t.category_id, 1, isMissed ? 0 : 1);
    }
  }

  if (categoryAgg.size === 0) return; // nothing to update

  // Update DB in a transaction
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const [categoryId, { due, done }] of categoryAgg.entries()) {
      await client.query(
        `
        INSERT INTO tasks_category_evaluation (category_id, total_due_tasks, total_done_tasks, created_at, updated_at)
        VALUES ($1, $2, $3, NOW(), CURRENT_DATE)
        ON CONFLICT (category_id)
        DO UPDATE SET
          total_due_tasks = tasks_category_evaluation.total_due_tasks + EXCLUDED.total_due_tasks,
          total_done_tasks = tasks_category_evaluation.total_done_tasks + EXCLUDED.total_done_tasks,
          updated_at = CURRENT_DATE
        `,
        [categoryId, due, done]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}