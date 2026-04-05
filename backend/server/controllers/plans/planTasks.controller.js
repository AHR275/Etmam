import pool from "../../../shared/databases/db.js";
import { asText,getOwnedPlanTask,getOwnedPlan,getPatchAssignments,touchPlan } from "../../helpers/plans.helper.js";

export async function createPlanTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    const {
      category_id = null,
      title,
      description = "",
      difficulty = "easy",
      importance = "medium",
      type = "one_time",
      due_at = null,
      time_of_day = null,
      recurrence_frequency = null,
      recurrence_interval = 1,
      recurrence_by_weekday = null,
      recurrence_by_monthday = null,
      recurrence_start_date = null,
      recurrence_end_date = null,
      recurrence_count = null,
      recurrence_anchor_date = null,
      reminder_enabled = false,
      reminder_before_minutes = null,
      position = 0,
      is_applied = false,
      created_by_mutem = false,
    } = req.body || {};

    const cleanTitle = asText(title);
    const cleanDescription = asText(description);

    if (!cleanTitle) {
      return res.status(400).json({ ok: false, error: "Title is required" });
    }

    const result = await client.query(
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
        time_of_day,
        recurrence_frequency,
        recurrence_interval,
        recurrence_by_weekday,
        recurrence_start_date,
        recurrence_end_date,
        recurrence_count,
        recurrence_anchor_date,
        position,
        recurrence_by_monthday,
        reminder_enabled,
        reminder_before_minutes,
        is_applied,
        created_by_mutem
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23
      )
      RETURNING *
      `,
      [
        planId,
        userId,
        category_id,
        cleanTitle,
        cleanDescription,
        difficulty,
        importance,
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
        recurrence_by_monthday,
        reminder_enabled,
        reminder_before_minutes,
        is_applied,
        created_by_mutem,
      ]
    );

    await touchPlan(client, planId);

    return res.status(201).json({
      ok: true,
      task: result.rows[0],
    });
  } catch (error) {
    console.error("createPlanTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to create plan task" });
  } finally {
    client.release();
  }
}

export async function getPlanTasks(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    const result = await client.query(
      `
      SELECT *
      FROM plan_tasks
      WHERE plan_id = $1
      ORDER BY position ASC, created_at ASC
      `,
      [planId]
    );

    return res.json({
      ok: true,
      tasks: result.rows,
    });
  } catch (error) {
    console.error("getPlanTasks error:", error);
    return res.status(500).json({ ok: false, error: "Failed to fetch plan tasks" });
  } finally {
    client.release();
  }
}

export async function updatePlanTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;
    const {id}= req.query;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, id, userId });
    if (!task) {
      return res.status(404).json({ ok: false, error: "Plan task not found" });
    }

    const payload = { ...req.body };

    if (Object.prototype.hasOwnProperty.call(payload, "title")) {
      payload.title = asText(payload.title);
      if (!payload.title) {
        return res.status(400).json({ ok: false, error: "Title cannot be empty" });
      }
    }

    if (Object.prototype.hasOwnProperty.call(payload, "description")) {
      payload.description = asText(payload.description);
    }

    const allowedFields = [
      "category_id",
      "title",
      "description",
      "difficulty",
      "importance",
      "type",
      "due_at",
      "time_of_day",
      "recurrence_frequency",
      "recurrence_interval",
      "recurrence_by_weekday",
      "recurrence_start_date",
      "recurrence_end_date",
      "recurrence_count",
      "recurrence_anchor_date",
      "position",
      "recurrence_by_monthday",
      "reminder_enabled",
      "reminder_before_minutes",
      "is_applied",
      "created_by_mutem",
      "applied_task_id",
    ];

    const { sets, values } = getPatchAssignments(payload, allowedFields, 1);

    const result = await client.query(
      `
      UPDATE plan_tasks
      SET ${sets.join(", ")}
      WHERE id = $${values.length + 1}
      RETURNING *
      `,
      [...values, id]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      task: result.rows[0],
    });
  } catch (error) {
    console.error("updatePlanTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to update plan task" });
  } finally {
    client.release();
  }
}

export async function deletePlanTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;
    const { id } = req.query;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, id, userId });
    if (!task) {
      return res.status(404).json({ ok: false, error: "Plan task not found" });
    }

    await client.query(
      `
      DELETE FROM plan_tasks
      WHERE id = $1
      `,
      [id]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      deleted: true,
      task_id: id,
    });
  } catch (error) {
    console.error("deletePlanTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to delete plan task" });
  } finally {
    client.release();
  }
}
