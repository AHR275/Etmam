// taskStatusTransitions.js
import pool from "../shared/databases/db.js";

/**
 * Called at end-of-day (or by a cron job) for a given date.
 * - progressing  →  completed
 * - waiting      →  missed
 *
 * @param {string} date  YYYY-MM-DD string for the day being closed out
 */
export default async function finaliseEndOfDayStatuses(date) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. progressing → completed
    const progressingResult = await client.query(
      `
      UPDATE task_status_history
      SET    status = 'completed'
      WHERE  date::date = $1::date
        AND  status     = 'progressing'
      RETURNING task_id, date, status
      `,
      [date]
    );

    // 2. waiting → missed
    const waitingResult = await client.query(
      `
      UPDATE task_status_history
      SET    status = 'missed'
      WHERE  date::date = $1::date
        AND  status     = 'waiting'
      RETURNING task_id, date, status
      `,
      [date]
    );

    await client.query("COMMIT");

    console.log(
      `[finaliseEndOfDayStatuses] date=${date} | ` +
      `progressing→completed: ${progressingResult.rowCount} | ` +
      `waiting→missed: ${waitingResult.rowCount}`
    );

    return {
      completed: progressingResult.rows,
      missed:    waitingResult.rows,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("finaliseEndOfDayStatuses:", error.message);
    throw error;
  } finally {
    client.release();
  }
}