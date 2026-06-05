import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  getNotificationsController,
  markAsReadController,
  getUnreadCountController,
} from "../controllers/notifications.controller.js";

const NotificationsRoutes = express.Router();

// Get all notifications for the authenticated user
NotificationsRoutes.get("/", requireAuth, getNotificationsController);

// Mark one notification as read
NotificationsRoutes.patch("/:id/read", requireAuth, markAsReadController);

// Get unread notifications count (for badge)
NotificationsRoutes.get("/unread-count", requireAuth, getUnreadCountController);

export default NotificationsRoutes;