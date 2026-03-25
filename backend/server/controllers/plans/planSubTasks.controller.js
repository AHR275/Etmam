import pool from "../../../shared/databases/db.js";
import { asText,getOwnedPlanTask,getOwnedPlanSubTask,getPatchAssignments,touchPlan } from "../../helpers/plans.helper.js";

export async function createPlanSubTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const task = await getOwnedPlanTask(client, { planId, taskId, userId });
    if (!task) {
      return res.status(404).json({ ok: false, error: "Plan task not found" });
    }

    const title = asText(req.body?.title);
    const description = asText(req.body?.description);
    const createdByMutem = Boolean(req.body?.created_by_mutem);

    if (!title) {
      return res.status(400).json({ ok: false, error: "Title is required" });
    }

    const result = await client.query(
      `
      INSERT INTO plan_sub_tasks (
        plan_task_id,
        title,
        description,
        created_by_mutem
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [taskId, title, description, createdByMutem]
    );

    await touchPlan(client, planId);

    return res.status(201).json({
      ok: true,
      sub_task: result.rows[0],
    });
  } catch (error) {
    console.error("createPlanSubTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to create plan sub task" });
  } finally {
    client.release();
  }
}

export async function updatePlanSubTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId, subTaskId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const subTask = await getOwnedPlanSubTask(client, {
      planId,
      taskId,
      subTaskId,
      userId,
    });

    if (!subTask) {
      return res.status(404).json({ ok: false, error: "Plan sub task not found" });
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
      "title",
      "description",
      "is_applied",
      "created_by_mutem",
      "applied_sub_task_id",
    ];

    const { sets, values } = getPatchAssignments(payload, allowedFields, 1);

    const result = await client.query(
      `
      UPDATE plan_sub_tasks
      SET ${sets.join(", ")}
      WHERE id = $${values.length + 1}
      RETURNING *
      `,
      [...values, subTaskId]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      sub_task: result.rows[0],
    });
  } catch (error) {
    console.error("updatePlanSubTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to update plan sub task" });
  } finally {
    client.release();
  }
}

export async function deletePlanSubTask(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId, taskId, subTaskId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const subTask = await getOwnedPlanSubTask(client, {
      planId,
      taskId,
      subTaskId,
      userId,
    });

    if (!subTask) {
      return res.status(404).json({ ok: false, error: "Plan sub task not found" });
    }

    await client.query(
      `
      DELETE FROM plan_sub_tasks
      WHERE id = $1
      `,
      [subTaskId]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      deleted: true,
      sub_task_id: subTaskId,
    });
  } catch (error) {
    console.error("deletePlanSubTask error:", error);
    return res.status(500).json({ ok: false, error: "Failed to delete plan sub task" });
  } finally {
    client.release();
  }
}