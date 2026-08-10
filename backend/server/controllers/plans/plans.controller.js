
import pool from "../../../shared/databases/db.js";
import {asText ,isUuid,getOwnedPlan,getPatchAssignments} from "../../helpers/plans.helper.js"
import { 
  hydrateSingleTask, hydrateTasks

} from "../../helpers/tasks.helper.js";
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
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!isUuid(planId)) {
      return res.status(400).json({
        ok: false,
        error: "Invalid planId",
      });
    }


    const plan = await getOwnedPlan(
      client,
      planId,
      userId
    );


    if (!plan) {
      return res.status(404).json({
        ok: false,
        error: "Plan not found",
      });
    }


    const [
      notesResult,
      tasksResult,
      categoriesResult,
    ] = await Promise.all([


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
        SELECT
          t.*,
          pt.id AS plan_task_id,
          pt.created_at AS added_at

        FROM plan_tasks pt

        JOIN tasks t
          ON t.id = pt.task_id

        WHERE pt.plan_id = $1

        ORDER BY pt.created_at ASC
        `,
        [planId]
      ),


      client.query(
        `
        SELECT *
        FROM categories
        
        where 
        user_id = $1

        ORDER BY created_at ASC
        `,
        [userId]
      ),

    ]);



    const tasks = await hydrateTasks(
      userId,
      tasksResult.rows
    );



    return res.json({
      ok: true,

      plan,

      notes: notesResult.rows,

      tasks,

      categories: categoriesResult.rows,
    });


  } catch (error) {

    console.error(
      "getPlanById error:",
      error
    );

    return res.status(500).json({
      ok: false,
      error: "Failed to fetch plan",
    });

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
