import pool from "../../shared/databases/db.js";
import { getMutemContext } from "../services/mutem/getMutemContext.service.js";
import { buildMutemPrompt } from "../services/mutem/buildMutemPrompt.service.js";
import { callGroqJSON } from "../services/mutem/callGroqJSON.service.js";
import { parseMutemResponse } from "../services/mutem/parseMutemResponse.service.js";
import { persistMutemEntities } from "../services/mutem/persistMutemEntities.service.js";

export async function Mutem(req,res){
    
  const client = await pool.connect();

  try {
    const userId = req.user?.userId;
    const { text, timezone } = req.body || {};

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        ok: false,
        error: "Text is required",
      });
    }

    const cleanText = String(text).trim();
    const userTimezone = timezone || "UTC";

    const context = await getMutemContext({
      client,
      userId,
      timezone: userTimezone,
    });

    const prompt = buildMutemPrompt({
      text: cleanText,
      timezone: userTimezone,
      context,
    });

    const rawModelText = await callGroqJSON(prompt);
    const parsed = parseMutemResponse(rawModelText);

    let createdCategories = [];
    let createdTasks = [];

    if (parsed.mode === "tasks_created" || parsed.mode === "mixed") {
      const persisted = await persistMutemEntities({
        client,
        userId,
        categories: parsed.categories,
        tasks: parsed.tasks,
        timezone: userTimezone,
      });

      createdCategories = persisted.createdCategories;
      createdTasks = persisted.createdTasks;
    }

    return res.json({
      ok: true,
      mode: parsed.mode,
      message: parsed.message,
      suggestions: parsed.suggestions,
      insight: parsed.insight,
      categories: createdCategories,
      tasks: createdTasks,
      meta: {
        used_context: true,
        created_tasks_count: createdTasks.length,
        created_categories_count: createdCategories.length,
      },
    });
  } catch (err) {
    console.error("Mutem /from-text error:", err);

    return res.status(500).json({
      ok: false,
      error: err?.message || "Failed to process Mutem request",
    });
  } finally {
    client.release();
  }
}
