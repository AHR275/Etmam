import express from "express";
import multer from "multer";

import { requireAuth } from "../middleware/checkAuth.js";
import {
  getTaskFiles,
  uploadTaskAttachment,
  deleteTaskAttachment,
  getPlanTaskFiles,
  uploadPlanTaskAttachment,
  deletePlanTaskAttachment,
} from "../controllers/uploads.controller.js";

const UplaodsRoutes = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

UplaodsRoutes.get(
  "/task-attachment",
  requireAuth,
  getTaskFiles
);

UplaodsRoutes.post(
  "/task-attachment",
  requireAuth,
  upload.single("file"),
  uploadTaskAttachment
);

UplaodsRoutes.delete(
  "/task-attachment",
  requireAuth,
  deleteTaskAttachment
);

UplaodsRoutes.get(
  "/plan-task-attachment",
  requireAuth,
  getPlanTaskFiles
);

UplaodsRoutes.post(
  "/plan-task-attachment",
  requireAuth,
  upload.single("file"),
  uploadPlanTaskAttachment
);

UplaodsRoutes.delete(
  "/plan-task-attachment",
  requireAuth,
  deletePlanTaskAttachment
);

export default UplaodsRoutes;
