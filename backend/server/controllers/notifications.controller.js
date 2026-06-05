import {
  getNotificationsByUser,
  markAsRead,
  getUnreadCount,
  NotificationTypes,
} from "../services/notifications.service.js";
// import from "../services/notifications.service.js"

function handleControllerError(res, error, fallbackMessage) {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(fallbackMessage, error);
  }

  return res.status(statusCode).json({
    error: error.message || fallbackMessage,
    detail: statusCode >= 500 ? error.message : undefined,
    code: error.code,
  });
}

// Get notifications for the authenticated user
export async function getNotificationsController(req, res) {
  try {
    const userId = req.user?.userId;

    const limit = Math.min(Number(req.query.limit) || 30, 100); // cap max to 100
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const notifications = await getNotificationsByUser(userId, limit, offset);

    return res.json( notifications );
  } catch (error) {
    return handleControllerError(res, error, "Failed to get notifications");
  }
}

// Mark a specific notification as read
export async function markAsReadController(req, res) {
  try {
    const userId = req.user?.userId;
    const notificationId = req.params.id;

    const notification = await markAsRead(notificationId, userId);

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    return res.json({ notification });
  } catch (error) {
    return handleControllerError(res, error, "Failed to mark notification as read");
  }
}

// Get unread notifications count (for bell icon)
export async function getUnreadCountController(req, res) {
  try {
    const userId = req.user?.userId;

    const count = await getUnreadCount(userId);

    return res.json({ count });
  } catch (error) {
    return handleControllerError(res, error, "Failed to get unread notifications count");
  }
}