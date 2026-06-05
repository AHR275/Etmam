/// ----------------------------------------------------///// 
/// -----------------------------------------------------///// 
/// --------------------- UNUSED  ----------------------///// 
/// -------------------------------------------------------///// 
/// -------------------------------------------------------///// 
/// --------------------------------------------------///// 
import pool from "./databases/db";


// notification.types.js

export const NotificationTypes = {
    TASK_ASSIGNED: "TASK_ASSIGNED",
    TASK_COMPLETED: "TASK_COMPLETED",
    TASK_OVERDUE: "TASK_OVERDUE",
    TASK_DUE_SOON:"TASK_DUE_SOON",

    PROJECT_INVITATION: "PROJECT_INVITATION",

    TEAM_INVITATION: "TEAM_INVITATION",

    COMMENT_MENTION: "COMMENT_MENTION",

    SYSTEM: "SYSTEM"
};


export async function createNotification({
    userId,
    notificationType,
    title,
    message = null,
    data = {}
}) {
    const query = `
        INSERT INTO notifications (
            user_id,
            notification_type,
            title,
            message,
            data
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
    `;

    const values = [userId, notificationType, title, message, JSON.stringify(data)];

    const result = await pool.query(query, values);
    return result.rows[0];
}

export async function getNotificationsByUser(userId, limit = 20, offset = 0) {
    const query = `
        SELECT *
        FROM notifications
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3;
    `;
    const result = await pool.query(query, [userId, limit, offset]);
    return result.rows;
}

export async function markAsRead(notificationId, userId) {
    const query = `
        UPDATE notifications
        SET is_read = TRUE, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND user_id = $2
        RETURNING *;
    `;
    const result = await pool.query(query, [notificationId, userId]);
    return result.rows[0];
}

export async function getUnreadCount(userId) {
    const query = `
        SELECT COUNT(*)::INTEGER AS count
        FROM notifications
        WHERE user_id = $1 AND is_read = FALSE;
    `;
    const result = await pool.query(query, [userId]);
    return result.rows[0].count;
}