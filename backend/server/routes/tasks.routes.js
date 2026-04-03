import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from "../controllers/tasks.controller.js";

const TasksRoutes = express.Router();

TasksRoutes.post("/", requireAuth, createTask);
TasksRoutes.get("/", requireAuth, getTasks);
TasksRoutes.patch("/:id", requireAuth, updateTask);
TasksRoutes.delete("/:id", requireAuth, deleteTask);

export default TasksRoutes;
