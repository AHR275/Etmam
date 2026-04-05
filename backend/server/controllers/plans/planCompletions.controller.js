import pool from "../../../shared/databases/db.js";
import {
  getOwnedPlanTask,
  getOwnedPlanSubTask,
  touchPlan,
} from "../../helpers/plans.helper.js";

function parseISODateOrNull(value) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : value;
}

function getCompletionDate(value) {
  return parseISODateOrNull(value) || new Date().toISOString().slice(0, 10);
}

export async function createPlanTaskCompletion(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId } = req.params;
    const date = getCompletionDate(req.body?.date);

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({ ok: false, message: "Plan task not found" });
    }

    const result = await client.query(
      `
      INSERT INTO plan_task_completions (task_id, completed_on)
      VALUES ($1, $2::date)
      ON CONFLICT (task_id, completed_on)
      DO UPDATE SET completed_at = NOW()
      RETURNING *
      `,
      [taskId, date]
    );

    await touchPlan(client, planId);

    return res.json({ ok: true, completion: result.rows[0] });
  } catch (err) {
    console.error("createPlanTaskCompletion error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}

export async function deletePlanTaskCompletion(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId } = req.params;
    const date = getCompletionDate(req.body?.date);

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({ ok: false, message: "Plan task not found" });
    }

    const result = await client.query(
      `
      DELETE FROM plan_task_completions
      WHERE task_id = $1
        AND completed_on = $2::date
      RETURNING *
      `,
      [taskId, date]
    );

    await touchPlan(client, planId);

    return res.json({ ok: true, removed: result.rows[0] || null });
  } catch (err) {
    console.error("deletePlanTaskCompletion error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}

export async function getPlanTaskCompletions(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({ ok: false, message: "Plan task not found" });
    }

    const result = await client.query(
      `
      SELECT completed_on::text AS completed_on, completed_at
      FROM plan_task_completions
      WHERE task_id = $1
      ORDER BY completed_on ASC
      `,
      [taskId]
    );

    return res.json({ ok: true, completions: result.rows });
  } catch (err) {
    console.error("getPlanTaskCompletions error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}

export async function createPlanSubTaskCompletion(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId, subTaskId } = req.params;
    const date = getCompletionDate(req.body?.date);

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const subTask = await getOwnedPlanSubTask(client, {
      planId,
      taskId,
      subTaskId,
      userId,
    });
    if (!subTask) {
      return res.status(404).json({ ok: false, message: "Plan sub task not found" });
    }

    const result = await client.query(
      `
      INSERT INTO plan_sub_task_completions (sub_task_id, completed_on)
      VALUES ($1, $2::date)
      ON CONFLICT (sub_task_id, completed_on)
      DO UPDATE SET completed_at = NOW()
      RETURNING *
      `,
      [subTaskId, date]
    );

    await touchPlan(client, planId);

    return res.json({ ok: true, completion: result.rows[0] });
  } catch (err) {
    console.error("createPlanSubTaskCompletion error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}

export async function deletePlanSubTaskCompletion(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId, subTaskId } = req.params;
    const date = getCompletionDate(req.body?.date);

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const subTask = await getOwnedPlanSubTask(client, {
      planId,
      taskId,
      subTaskId,
      userId,
    });
    if (!subTask) {
      return res.status(404).json({ ok: false, message: "Plan sub task not found" });
    }

    const result = await client.query(
      `
      DELETE FROM plan_sub_task_completions
      WHERE sub_task_id = $1
        AND completed_on = $2::date
      RETURNING *
      `,
      [subTaskId, date]
    );

    await touchPlan(client, planId);

    return res.json({ ok: true, removed: result.rows[0] || null });
  } catch (err) {
    console.error("deletePlanSubTaskCompletion error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}

export async function getPlanSubTaskCompletions(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId, subTaskId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, message: "Unauthorized" });
    }

    const subTask = await getOwnedPlanSubTask(client, {
      planId,
      taskId,
      subTaskId,
      userId,
    });
    if (!subTask) {
      return res.status(404).json({ ok: false, message: "Plan sub task not found" });
    }

    const result = await client.query(
      `
      SELECT completed_on::text AS completed_on, completed_at
      FROM plan_sub_task_completions
      WHERE sub_task_id = $1
      ORDER BY completed_on ASC
      `,
      [subTaskId]
    );

    return res.json({ ok: true, completions: result.rows });
  } catch (err) {
    console.error("getPlanSubTaskCompletions error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  } finally {
    client.release();
  }
}
