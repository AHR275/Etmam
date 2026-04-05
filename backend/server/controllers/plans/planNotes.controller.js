import pool from "../../../shared/databases/db.js";
import { asText,getOwnedPlanNote,getOwnedPlan,getPatchAssignments,touchPlan } from "../../helpers/plans.helper.js";
export async function createPlanNote(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;

    const title = asText(req.body?.title);
    const content = asText(req.body?.content);
    // const createdByMutem = Boolean(req.body?.created_by_mutem);

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const plan = await getOwnedPlan(client, planId, userId);
    if (!plan) {
      return res.status(404).json({ ok: false, error: "Plan not found" });
    }

    if (!content) {
      return res.status(400).json({ ok: false, error: "Content is required" });
    }

    const result = await client.query(
      `
      INSERT INTO plan_notes (
        plan_id,
        title,
        content

      )
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [planId, title || null, content]
    );

    await touchPlan(client, planId);

    return res.status(201).json({
      ok: true,
      note: result.rows[0],
    });
  } catch (error) {
    console.error("createPlanNote error:", error);
    return res.status(500).json({ ok: false, error: "Failed to create note" });
  } finally {
    client.release();
  }
}

export async function updatePlanNote(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;
    const {id}=req.query

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const note = await getOwnedPlanNote(client, { planId, id, userId });
    if (!note) {
      return res.status(404).json({ ok: false, error: "Note not found" });
    }

    const payload = {};
    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
      payload.title = asText(req.body.title) || null;
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "content")) {
      payload.content = asText(req.body.content);
      if (!payload.content) {
        return res.status(400).json({ ok: false, error: "Content cannot be empty" });
      }
    }

    const { sets, values } = getPatchAssignments(payload, ["title", "content"], 1);

    const result = await client.query(
      `
      UPDATE plan_notes
      SET ${sets.join(", ")}
      WHERE id = $${values.length + 1}
      RETURNING *
      `,
      [...values, id]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      note: result.rows[0],
    });
  } catch (error) {
    console.error("updatePlanNote error:", error);
    return res.status(500).json({ ok: false, error: "Failed to update note" });
  } finally {
    client.release();
  }
}

export async function deletePlanNote(req, res) {
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { planId } = req.params;
    const {id}=req.query; 

    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }

    const note = await getOwnedPlanNote(client, { planId, id, userId });
    if (!note) {
      return res.status(404).json({ ok: false, error: "Note not found" });
    }

    await client.query(
      `
      DELETE FROM plan_notes
      WHERE id = $1
      `,
      [id]
    );

    await touchPlan(client, planId);

    return res.json({
      ok: true,
      deleted: true,
      note_id: id,
    });
  } catch (error) {
    console.error("deletePlanNote error:", error);
    return res.status(500).json({ ok: false, error: "Failed to delete note" });
  } finally {
    client.release();
  }
}