import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  createTaskCompletion,
  deleteTaskCompletion,
  getTaskCompletions,
  createSubTaskCompletion,
  deleteSubTaskCompletion,
  getSubTaskCompletions,
} from "../controllers/completions.controller.js";

const CompletionsRoutes = express.Router();

CompletionsRoutes.post("/tasks", requireAuth, createTaskCompletion);
CompletionsRoutes.delete("/tasks", requireAuth, deleteTaskCompletion);
CompletionsRoutes.get("/tasks", requireAuth, getTaskCompletions);
CompletionsRoutes.post("/sub_tasks", requireAuth, createSubTaskCompletion);
CompletionsRoutes.delete("/sub_tasks", requireAuth, deleteSubTaskCompletion);
CompletionsRoutes.get("/sub_tasks", requireAuth, getSubTaskCompletions);

export default CompletionsRoutes;
