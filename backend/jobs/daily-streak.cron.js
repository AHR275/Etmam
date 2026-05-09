import pool from "../shared/databases/db.js";
import { GetTodayTasks } from "./getTodayTasks.js";






async function isAllTasksCompletedWithDue(todayTasks) {
  const {one, daily, weekly, monthly , statusBased} = todayTasks;

  const totalDone = one.doneTasks.length + daily.doneTasks.length + weekly.doneTasks.length + monthly.doneTasks.length+ statusBased.doneTasks.length ;
  const totalMissed = one.missedTasks.length + daily.missedTasks.length + weekly.missedTasks.length + monthly.missedTasks.length  + statusBased.missedTasks.length;

  return { totalDone, totalMissed, ok: totalDone > 0 && totalMissed === 0 };
}


// --------------------- ENTRYPOINT ---------------------

export default async function dailyStreak(user,prevDate,todayLocal,todayTasks) {

  const { totalDone, totalMissed, ok } = await isAllTasksCompletedWithDue(todayTasks);

  // If no tasks due, just mark processed so we don’t re-check every hour


  // await DailyEvaluation(user,totalDone,totalMissed,prevDate)

  if (!ok) {
    await pool.query(
      `
      UPDATE users
      SET
        streak_current = 0
        
      WHERE id = $1;
      `,
      [user.id]
    );

    console.log("RESET", user.username, { todayLocal, prevDate, totalDone, totalMissed });
    return;
  }

  const res = await pool.query(
    `
    UPDATE users
    SET
      streak_current = COALESCE(streak_current, 0) + 1,
      streak_best = GREATEST(COALESCE(streak_best, 0), COALESCE(streak_current, 0) + 1)
      
    WHERE id = $1
    RETURNING username, streak_current, streak_best;
    `,
    [user.id]
  );

  console.log("INCREMENT", res.rows[0]);
}
