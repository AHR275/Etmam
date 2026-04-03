import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  createSubTask,
  getSubTasks,
  updateSubTask,
  deleteSubTask,
} from "../controllers/subTasks.controller.js";

const SubTasksRoutes = express.Router();

SubTasksRoutes.post("/", requireAuth, createSubTask);
SubTasksRoutes.get("/", requireAuth, getSubTasks);
SubTasksRoutes.patch("/", requireAuth, updateSubTask);
SubTasksRoutes.delete("/", requireAuth, deleteSubTask);

export default SubTasksRoutes;
