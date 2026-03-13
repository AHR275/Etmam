import express from "express";
import { getUserCategories, createTasksForUser } from "../../shared/databases/tasks.store.js";
import { parseTasksWithGroq } from "../../shared/mutem/AITaskParser.js";
import { requireAuth } from "../middleware/checkAuth.js";



const MutemRoutes = express.Router();

// Assumes req.user.userId already exists from auth middleware
MutemRoutes.post("/from-text", requireAuth,async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { text, timezone } = req.body;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unahorized",
      });
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        ok: false,
        error: "Text is required.",
      });
    }

    const categories = await getUserCategories(userId);

    const parsedTasks = await parseTasksWithGroq({
      userText: text.trim(),
      categories,
      userTimezone: timezone || "Asia/Riyadh",
    });

    if (!Array.isArray(parsedTasks) || parsedTasks.length === 0) {
      return res.status(422).json({
        ok: false,
        error: "No tasks could be extracted.",
      });
    }

    const createdTasks = await createTasksForUser(userId, parsedTasks);

    return res.status(201).json({
      ok: true,
      parsed_count: parsedTasks.length,
      created_count: createdTasks.length,
      tasks: createdTasks,
    });
  } catch (error) {
    console.error("AI task creation error:", error);

    return res.status(500).json({
      ok: false,
      error: error.message || "Failed to create tasks from text.",
    });
  }
});

export default MutemRoutes;