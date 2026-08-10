import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/tasks.controller.js";
import {
  createTaskStatusHistoryEntry,
  getTaskLatestStatus,
  getTaskStatusHistory,
} from "../controllers/taskStatus.controller.js";

const TasksRoutes = express.Router();

TasksRoutes.post("/", requireAuth, createTask);
TasksRoutes.get("/", requireAuth, getTasks);
TasksRoutes.get("/:id", requireAuth, getTaskById);
TasksRoutes.patch("/:id", requireAuth, updateTask);
TasksRoutes.delete("/:id", requireAuth, deleteTask);

TasksRoutes.post("/:id/status-history", requireAuth, createTaskStatusHistoryEntry);
TasksRoutes.get("/:id/status-history", requireAuth, getTaskStatusHistory);
TasksRoutes.get("/:id/latest-status", requireAuth, getTaskLatestStatus);

export default TasksRoutes;
