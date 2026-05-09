import pool from "../shared/databases/db.js";
import dailyStreak  from "./daily-streak.cron.js";
// import tasksReminder from "./tasks-reminder.cron.js";
import DailyEvaluation from "./tasks-daily-evaluation.js";
import CategoryEvaluation from "./tasks-category-evaluation.js";
import { GetTodayTasks } from "./getTodayTasks.js";
import finaliseEndOfDayStatuses from "./finaliseEndOfDayStatuses.js";
import { fifteenMinuteLimiter } from "../server/middleware/rateLimits.js";


// // Returns YYYY-MM-DD for "now" in the user's timezone, or for a given date in that timezone
function getLocalDateISO(timeZone, date = new Date()) {
  const d = date ? new Date(date) : new Date();

  // Guard: timeZone must be a valid IANA string
  if (typeof timeZone !== "string" || timeZone.length === 0) {
    throw new Error(`Invalid timeZone: ${timeZone}`);
  }

  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d); // YYYY-MM-DD
}

function prevDateISO(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d)); // avoid DST issues
  dt.setUTCDate(dt.getUTCDate() - 1);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}



async function main() {

  const usersRes = await pool.query(
    "SELECT id, username, timezone, last_processed_date FROM users"
  );

  for (const user of usersRes.rows) {
    const tz = user.timezone;
    const todayLocal = getLocalDateISO(tz);         // YYYY-MM-DD in user tz
    const prevDate = prevDateISO(todayLocal);       // YYYY-MM-DD

    // Convert last_processed_date (Date from pg) -> YYYY-MM-DD string (in UTC)
    // We compare string-to-string (safe + simple)
    const lastProcessedLocal = user.last_processed_date
      ? getLocalDateISO(user.timezone, user.last_processed_date)
      : null;

    const shouldRun = !lastProcessedLocal || todayLocal > lastProcessedLocal;

    // console.log("USER", user.id, {
    //   username: user.username,
    //   tz,
    //   lastProcessedLocal,
    //   todayLocal,
    //   prevDate,
    //   shouldRun,
    // });

    if (!shouldRun) continue;
    const todayTasks = await GetTodayTasks(user,prevDate);
    await DailyEvaluation(user,prevDate,todayTasks)
    await CategoryEvaluation(todayTasks);
    await dailyStreak(user,prevDate,todayLocal,todayTasks);
    await finaliseEndOfDayStatuses(prevDate);
    

      
    await pool.query(
      `
      UPDATE users
      SET last_processed_date = $2::date
      WHERE id = $1;
      `,
      [user.id, todayLocal]
    );

    console.log("updated : ", user.username, { todayLocal, prevDate });

      
  }
  // await tasksReminder();
  console.log("runned >>>>>>.")
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});