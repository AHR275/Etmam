
import pool from "../../../shared/databases/db.js";
import {asText ,isUuid,getOwnedPlan,getPatchAssignments} from "../../helpers/plans.helper.js"
export async function createPlan(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const title = asText(req.body?.title);
    const description = asText(req.body?.description);

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    if (!title) {
      return res.status(400).json({ ok: false, error: "Title is required" });
    }

    const result = await client.query(
      `
      INSERT INTO plans (user_id, title, description)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [userId, title, description]
    );

    return res.status(201).json({
      ok: true,
      plan: result.rows[0],
    });
  } catch (error) {
    console.error("createPlan error:", error);
    return res.status(500).json({ ok: false, error: "Failed to create plan" });
  } finally {
    client.release();
  }
}

export async function getPlans(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const result = await client.query(
      `
      SELECT
        p.*,
        COUNT(DISTINCT pt.id) AS tasks_count,
        COUNT(DISTINCT pn.id) AS notes_count
        
      FROM plans p
      LEFT JOIN plan_tasks pt ON pt.plan_id = p.id
      LEFT JOIN plan_notes pn ON pn.plan_id = p.id

      WHERE p.user_id = $1
      GROUP BY p.id
      ORDER BY p.updated_at DESC, p.created_at DESC
      `,
      [userId]
    );

    return res.json({
      ok: true,
      plans: result.rows,
    });
  } catch (error) {
    console.error("getPlans error:", error);
    return res.status(500).json({ ok: false, error: "Failed to fetch plans" });
  } finally {
    client.release();
  }
}
export async function getPlanById(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    if (!isUuid(planId)) {
      return res.status(400).json({ ok: false, error: "Invalid planId" });
    }

    const plan = await getOwnedPlan(client, planId, userId);

    if (!plan) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    const [
      notesResult,
      tasksResult,
      subTasksResult,
      categoriesResult,
      attachmentsResult,
      taskCompletionsResult,
      subTaskCompletionsResult,
    ] =
      await Promise.all([
        client.query(
          `
          SELECT *
          FROM plan_notes
          WHERE plan_id = $1
          ORDER BY created_at ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT *
          FROM plan_tasks
          WHERE plan_id = $1
          ORDER BY position ASC, created_at ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT pst.*
          FROM plan_sub_tasks pst
          JOIN plan_tasks pt ON pt.id = pst.plan_task_id
          WHERE pt.plan_id = $1
          ORDER BY pst.created_at ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT *
          FROM plan_categories
          WHERE plan_id = $1
          ORDER BY created_at ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT
            ptf.id,
            ptf.plan_task_id,
            ptf.object_key,
            ptf.file_name,
            ptf.mime_type,
            ptf.file_size,
            ptf.public_url,
            ptf.created_at
          FROM plan_tasks_files ptf
          JOIN plan_tasks pt ON pt.id = ptf.plan_task_id
          WHERE pt.plan_id = $1
          ORDER BY ptf.created_at ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT
            ptc.task_id,
            ptc.completed_on::text AS completed_on,
            ptc.completed_at
          FROM plan_task_completions ptc
          JOIN plan_tasks pt ON pt.id = ptc.task_id
          WHERE pt.plan_id = $1
          ORDER BY ptc.completed_on ASC
          `,
          [planId]
        ),
        client.query(
          `
          SELECT
            pstc.sub_task_id,
            pstc.completed_on::text AS completed_on,
            pstc.completed_at
          FROM plan_sub_task_completions pstc
          JOIN plan_sub_tasks pst ON pst.id = pstc.sub_task_id
          JOIN plan_tasks pt ON pt.id = pst.plan_task_id
          WHERE pt.plan_id = $1
          ORDER BY pstc.completed_on ASC
          `,
          [planId]
        ),
      ]);

    const taskCompletionsByTaskId = new Map();
    for (const row of taskCompletionsResult.rows) {
      if (!taskCompletionsByTaskId.has(row.task_id)) {
        taskCompletionsByTaskId.set(row.task_id, []);
      }

      taskCompletionsByTaskId.get(row.task_id).push({
        completed_on: row.completed_on,
        completed_at: row.completed_at,
      });
    }

    const subTaskCompletionsBySubTaskId = new Map();
    for (const row of subTaskCompletionsResult.rows) {
      if (!subTaskCompletionsBySubTaskId.has(row.sub_task_id)) {
        subTaskCompletionsBySubTaskId.set(row.sub_task_id, []);
      }

      subTaskCompletionsBySubTaskId.get(row.sub_task_id).push({
        completed_on: row.completed_on,
        completed_at: row.completed_at,
      });
    }

    const attachmentsByTaskId = new Map();
    for (const row of attachmentsResult.rows) {
      const file = {
        id: row.id,
        plan_task_id: row.plan_task_id,
        object_key: row.object_key,
        file_name: row.file_name,
        mime_type: row.mime_type,
        file_size: row.file_size,
        public_url: row.public_url,
        created_at: row.created_at,
      };

      if (!attachmentsByTaskId.has(row.plan_task_id)) {
        attachmentsByTaskId.set(row.plan_task_id, []);
      }

      attachmentsByTaskId.get(row.plan_task_id).push(file);
    }

    const subTasksWithCompletions = subTasksResult.rows.map((subTask) => ({
      ...subTask,
      completedDates: subTaskCompletionsBySubTaskId.get(subTask.id) ?? [],
    }));

    const tasksWithAttachments = tasksResult.rows.map((task) => ({
      ...task,
      completedDates: taskCompletionsByTaskId.get(task.id) ?? [],
      attachments: attachmentsByTaskId.get(task.id) ?? [],
    }));

    return res.json({
      ok: true,
      plan,
      notes: notesResult.rows,
      tasks: tasksWithAttachments,
      sub_tasks: subTasksWithCompletions,
      categories: categoriesResult.rows,
    });
  } catch (error) {
    console.error("getPlanById error:", error);
    return res.status(500).json({ ok: false, error: "Failed to fetch plan" });
  } finally {
    client.release();
  }
}

export async function updatePlan(req, res) {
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

    const payload = {};
    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
      payload.title = asText(req.body.title);
      if (!payload.title) {
        return res.status(400).json({ ok: false, error: "Title cannot be empty" });
      }
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
      payload.description = asText(req.body.description);
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "status")) {
      payload.status = req.body.status;
    }

    const { sets, values } = getPatchAssignments(payload, ["title", "description", "status"], 1);

    const result = await client.query(
      `
      UPDATE plans
      SET ${sets.join(", ")}
      WHERE id = $${values.length + 1}
        AND user_id = $${values.length + 2}
      RETURNING *
      `,
      [...values, planId, userId]
    );

    return res.json({
      ok: true,
      plan: result.rows[0],
    });
  } catch (error) {
    console.error("updatePlan error:", error);
    return res.status(500).json({ ok: false, error: "Failed to update plan" });
  } finally {
    client.release();
  }
}

export async function deletePlan(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const result = await client.query(
      `
      DELETE FROM plans
      WHERE id = $1 AND user_id = $2
      RETURNING id
      `,
      [planId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    return res.json({
      ok: true,
      deleted: true,
      plan_id: planId,
    });
  } catch (error) {
    console.error("deletePlan error:", error);
    return res.status(500).json({ ok: false, error: "Failed to delete plan" });
  } finally {
    client.release();
  }
}
