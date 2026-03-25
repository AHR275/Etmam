import pool from "../../../shared/databases/db.js";

export async function applyPlanTasks(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;
    const taskIds = Array.isArray(req.body?.task_ids) ? req.body.task_ids : [];

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    if (!taskIds.length) {
      return res.status(400).json({ ok: false, error: "task_ids is required" });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    await client.query("BEGIN");

    const appliedTasks = [];

    for (const planTaskId of taskIds) {
      const taskResult = await client.query(
        `
        SELECT *
        FROM plan_tasks
        WHERE id = $1
          AND plan_id = $2
          AND user_id = $3
        LIMIT 1
        `,
        [planTaskId, planId, userId]
      );

      if (taskResult.rowCount === 0) continue;

      const pt = taskResult.rows[0];

      const insertedTaskResult = await client.query(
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
          time_of_day,
          recurrence_frequency,
          recurrence_interval,
          recurrence_by_weekday,
          recurrence_start_date,
          recurrence_end_date,
          recurrence_count,
          recurrence_anchor_date,
          position,
          pinned,
          recurrence_by_monthday,
          reminder_enabled,
          reminder_before_minutes
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, 'active', $7, $8, $9,
          $10, $11, $12, $13, $14, $15, $16, $17, false, $18, $19, $20
        )
        RETURNING *
        `,
        [
          pt.user_id,
          pt.category_id,
          pt.title,
          pt.description,
          pt.difficulty,
          pt.importance,
          pt.type,
          pt.due_at,
          pt.time_of_day,
          pt.recurrence_frequency,
          pt.recurrence_interval,
          pt.recurrence_by_weekday,
          pt.recurrence_start_date,
          pt.recurrence_end_date,
          pt.recurrence_count,
          pt.recurrence_anchor_date,
          pt.position,
          pt.recurrence_by_monthday,
          pt.reminder_enabled,
          pt.reminder_before_minutes,
        ]
      );

      const newTask = insertedTaskResult.rows[0];

      const subTasksResult = await client.query(
        `
        SELECT *
        FROM plan_sub_tasks
        WHERE plan_task_id = $1
        ORDER BY created_at ASC
        `,
        [planTaskId]
      );

      for (const subTask of subTasksResult.rows) {
        const insertedSubTask = await client.query(
          `
          INSERT INTO sub_tasks (
            task_id,
            title,
            description
          )
          VALUES ($1, $2, $3)
          RETURNING id
          `,
          [newTask.id, subTask.title, subTask.description]
        );

        await client.query(
          `
          UPDATE plan_sub_tasks
          SET is_applied = true,
              applied_sub_task_id = $2,
              updated_at = now()
          WHERE id = $1
          `,
          [subTask.id, insertedSubTask.rows[0].id]
        );
      }

      await client.query(
        `
        UPDATE plan_tasks
        SET is_applied = true,
            applied_task_id = $2,
            updated_at = now()
        WHERE id = $1
        `,
        [planTaskId, newTask.id]
      );

      appliedTasks.push(newTask);
    }

    await touchPlan(client, planId);

    await client.query("COMMIT");

    return res.json({
      ok: true,
      tasks: appliedTasks,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("applyPlanTasks error:", error);
    return res.status(500).json({ ok: false, error: "Failed to apply plan tasks" });
  } finally {
    client.release();
  }
}