import express from "express";
import pool from "../../shared/databases/db.js";
// import { fromBody, toTask } from "../models.model.js";
import { requireAuth } from "../middleware/checkAuth.js";

// const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
const CompletionsRoutes = express.Router();
function parseISODateOrNull(value) {
  if (!value) return null;
  // Accept "YYYY-MM-DD"
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(value + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? null : value;
}

/**
 * POST /:task_id/complete
 * body: { date?: "YYYY-MM-DD" }
 * - Marks completion for that date (default: today)
 * - Uses UPSERT so repeated clicks won’t create duplicates
 */

/* ---------------  main tasks------------*/
CompletionsRoutes.post("/tasks", requireAuth, async (req, res) => {
  try {
    const { task_id } = req.query;

    // if you store user on req.user from auth middleware:
    const user_id = req.user?.userId;

    const date = parseISODateOrNull(req.body?.date) || null;

    // Ensure task belongs to user (VERY important)
    const taskCheck = await pool.query(
      `SELECT id FROM tasks WHERE id=$1 AND user_id=$2 `,
      [task_id,user_id]
    );

    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    // If no date provided, use CURRENT_DATE in SQL
    const result = await pool.query(
      `
      INSERT INTO task_completions (task_id, completed_on)
      VALUES ($1, $2)
      ON CONFLICT (task_id, completed_on)
      DO UPDATE SET completed_at = NOW()
      RETURNING *
      `,
      [task_id, date]
    );

    return res.json({ ok: true, completion: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

/**
 * DELETE /:task_id/complete
 * body: { date?: "YYYY-MM-DD" }
 * - Removes completion record for that date (default: today)
 */
CompletionsRoutes.delete("/tasks", requireAuth, async (req, res) => {
  try {
    const { task_id } = req.query;
    const user_id = req.user?.userId;

    const date = parseISODateOrNull(req.body?.date) || null;

    // Ensure task belongs to user
    const taskCheck = await pool.query(
      `SELECT id FROM tasks WHERE id=$1 AND user_id=$2`,
      [task_id, user_id]
    );

    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    const result = await pool.query(
      `
      DELETE FROM task_completions
      WHERE task_id = $1
        AND completed_on = COALESCE($2::date, CURRENT_DATE)
      RETURNING *
      `,
      [task_id, date]
    );

    return res.json({ ok: true, removed: result.rows[0] || null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});


CompletionsRoutes.get("/tasks", requireAuth, async (req, res) => {
  try {
    const { task_id } = req.query;
    const user_id = req.user?.userId;

    const taskCheck = await pool.query(
      `SELECT id FROM tasks WHERE id=$1 AND user_id=$2`,
      [task_id, user_id]
    );
    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    const result = await pool.query(
      `
      SELECT completed_on::text AS completed_on, completed_at
      FROM task_completions
      WHERE task_id = $1
      ORDER BY completed_on ASC
      `,
      [task_id]
    );

    return res.json({ ok: true, completions: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});


/* ---------------  sub tasks------------*/
CompletionsRoutes.post("/sub_tasks", requireAuth, async (req, res) => {
  try {
    const { sub_task_id } = req.query;

    // if you store user on req.user from auth middleware:
    const user_id = req.user?.userId;

    const date = parseISODateOrNull(req.body?.date) || null;

    // Ensure task belongs to user (VERY important)
    const taskCheck = await pool.query(
      `SELECT id FROM sub_tasks WHERE id=$1   `,
      [sub_task_id]
    );

    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    // If no date provided, use CURRENT_DATE in SQL
    const result = await pool.query(
      `
      INSERT INTO sub_task_completions (sub_task_id, completed_on)
      VALUES ($1, $2)
      ON CONFLICT (sub_task_id, completed_on)
      DO UPDATE SET completed_at = NOW()
      RETURNING *
      `,
      [sub_task_id, date]
    );

    return res.json({ ok: true, completion: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

/**
 * DELETE /:task_id/complete
 * body: { date?: "YYYY-MM-DD" }
 * - Removes completion record for that date (default: today)
 */
CompletionsRoutes.delete("/sub_tasks", requireAuth, async (req, res) => {
  try {
    const { sub_task_id } = req.query;
    const user_id = req.user?.userId;

    const date = parseISODateOrNull(req.body?.date) || null;

    // Ensure task belongs to user
    const taskCheck = await pool.query(
      `SELECT id FROM sub_tasks WHERE id=$1 `,
      [sub_task_id]
    );

    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    const result = await pool.query(
      `
      DELETE FROM sub_task_completions
      WHERE sub_task_id = $1
        AND completed_on = COALESCE($2::date, CURRENT_DATE)
      RETURNING *
      `,
      [sub_task_id, date]
    );

    return res.json({ ok: true, removed: result.rows[0] || null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});


CompletionsRoutes.get("/sub_tasks", requireAuth, async (req, res) => {
  try {
    const { sub_task_id } = req.query;
    const user_id = req.user?.userId;

    const taskCheck = await pool.query(
      `SELECT id FROM sub_tasks WHERE id=$1 `,
      [sub_task_id]
    );
    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ ok: false, message: "Task not found" });
    }

    const result = await pool.query(
      `
      SELECT completed_on::text AS completed_on, completed_at
      FROM sub_task_completions
      WHERE sub_task_id = $1
      ORDER BY completed_on ASC
      `,
      [sub_task_id]
    );

    return res.json({ ok: true, completions: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

export default CompletionsRoutes;