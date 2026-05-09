import pool from "../shared/databases/db.js";

export default async function CategoryEvaluation(todayTasks) {
  // todayTasks = { one, daily, weekly, monthly }
  // each has: { doneTasks: [{id, category_id}], missedTasks: [{id, category_id}] }

  const allBuckets = [todayTasks.one, todayTasks.daily, todayTasks.weekly, todayTasks.monthly , todayTasks.statusBased];

  // Map<categoryId, { due: number, done: number }>
  const categoryAgg = new Map();

  const add = (categoryId, dueInc, doneInc) => {
    if (!categoryId) return;
    const cur = categoryAgg.get(categoryId) || { due: 0, done: 0 };
    cur.due += dueInc;
    cur.done += doneInc;
    categoryAgg.set(categoryId, cur);
  };

  for (const bucket of allBuckets) {
    const doneTasks   = bucket?.doneTasks   || [];
    const missedTasks = bucket?.missedTasks || [];

    for (const t of doneTasks) {
      add(t.category_id, 1, 1); // due +1, done +1
    }

    for (const t of missedTasks) {
      add(t.category_id, 1, 0); // due +1, done +0
    }
  }

  if (categoryAgg.size === 0) return;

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
          total_due_tasks  = tasks_category_evaluation.total_due_tasks  + EXCLUDED.total_due_tasks,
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