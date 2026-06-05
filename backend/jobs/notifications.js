// import  from "./databases/db";
import pool from "../shared/databases/db";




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
