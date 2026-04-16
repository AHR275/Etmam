import pool from "../shared/databases/db.js";

// Returns YYYY-MM-DD for "now" in the user's timezone, or for a given date in that timezone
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

// --------------------- COUNTS (SQL UNCHANGED) ---------------------

const missedRowsCondition = ` 
  AND NOT EXISTS (
    SELECT 1
    FROM task_status_history tc2
    WHERE tc2.task_id = t.id
      AND tc2.status = 'completed'
      AND tc2.date::date = $2::date
  )

`

async function OneTimeCounts(user, prevDate) {
  try {
    const dueRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'one_time'
        AND t.due_at::date = $2::date;
      `,
      [user.id, prevDate]
    );

    const missedRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'one_time'
        AND t.due_at::date = $2::date

        ${missedRowsCondition}
        ;
      `
      ,
      [user.id, prevDate]
    );

   const dueTasks = dueRows.rows; 
   const missedTasks = missedRows.rows ; 
   return {dueTasks,missedTasks}
  } catch (error) {
    console.error("OneTimeCounts:", error.message);
    return { dueTasks:[], missedTasks: []  };
  }
}

async function DailyCounts(user, prevDate) {
  try {
    const dueRows = await pool.query(
      `
      SELECT
        t.id , 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'daily'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          (($2::date - COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        );
      `,
      [user.id, prevDate]
    );
    const missedRows = await pool.query(
      `
      SELECT
        t.id , 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'daily'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          (($2::date - COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        )

        ${missedRowsCondition}
        ;
      `,
      [user.id, prevDate]
    );

   const dueTasks = dueRows.rows; 
   const missedTasks = missedRows.rows ; 
   return {dueTasks,missedTasks}
  } catch (error) {
    console.error("DailyCounts:", error.message);
    return { dueTasks:[], missedTasks: []  };
  }
}

async function WeeklyCounts(user, prevDate) {
  try {
    const weekDay = new Date(prevDate + "T12:00:00Z").getUTCDay(); // 0..6
    const iso = weekDay === 0 ? 7 : weekDay; // 1..7 (Mon..Sun)

    const dueRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'weekly'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          ( (($2::date - COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int / 7)
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        )
        AND $3 = ANY(t.recurrence_by_weekday);
      `,
      [user.id, prevDate, iso]
    );
    const missedRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
      AND tc.status = 'completed'
      AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'weekly'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          ( (($2::date - COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int / 7)
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        )
        AND $3 = ANY(t.recurrence_by_weekday)

        ${missedRowsCondition}
        ;
      `,
      [user.id, prevDate, iso]
    );

   const dueTasks = dueRows.rows; 
   const missedTasks = missedRows.rows ; 
   return {dueTasks,missedTasks}
  } catch (error) {
    console.error("WeeklyCounts:", error.message);
    return { dueTasks:[], missedTasks: []  };
  }
}

async function MonthlyCounts(user, prevDate) {
  try {
    const dueRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
       AND tc.status = 'completed'
       AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'monthly'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          (
            (
              (EXTRACT(YEAR  FROM $2::date)::int - EXTRACT(YEAR  FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int) * 12
              + (EXTRACT(MONTH FROM $2::date)::int - EXTRACT(MONTH FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int)
            )
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        )
        AND (
          EXTRACT(DAY FROM $2::date)::int
          =
          LEAST(
            EXTRACT(DAY FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int,
            EXTRACT(
              DAY FROM (date_trunc('month', $2::date) + INTERVAL '1 month - 1 day')
            )::int
          )
        );
      `,
      [user.id, prevDate]
    );
    const missedRows = await pool.query(
      `
      SELECT
        t.id, 
        t.category_id
      FROM tasks t
      LEFT JOIN task_status_history tc
        ON tc.task_id = t.id
       AND tc.status = 'completed'
       AND tc.date::date = $2::date
      WHERE t.user_id = $1
        AND t.type = 'recurring'
        AND t.recurrence_frequency = 'monthly'
        AND t.recurrence_start_date <= $2::date
        AND (t.recurrence_end_date IS NULL OR t.recurrence_end_date >= $2::date)
        AND (
          (
            (
              (EXTRACT(YEAR  FROM $2::date)::int - EXTRACT(YEAR  FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int) * 12
              + (EXTRACT(MONTH FROM $2::date)::int - EXTRACT(MONTH FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int)
            )
            % COALESCE(t.recurrence_interval, 1)
          ) = 0
        )
        AND (
          EXTRACT(DAY FROM $2::date)::int
          =
          LEAST(
            EXTRACT(DAY FROM COALESCE(t.recurrence_anchor_date, t.recurrence_start_date))::int,
            EXTRACT(
              DAY FROM (date_trunc('month', $2::date) + INTERVAL '1 month - 1 day')
            )::int
          )
        )
        ${missedRowsCondition}
        ;
      `,
      [user.id, prevDate]
    );

    const  dueTasks = dueRows.rows;
    const  missedTasks = missedRows.rows;
    return {dueTasks,missedTasks};
  } catch (error) {
    console.error("MonthlyCounts:", error.message);
    return { dueTasks:[], missedTasks:[] };
  }
}

// for daily streak 
export  async function GetTodayTasks(user, prevDate) {
  const [one, daily, weekly, monthly] = await Promise.all([
    OneTimeCounts(user, prevDate),
    DailyCounts(user, prevDate),
    WeeklyCounts(user, prevDate),
    MonthlyCounts(user, prevDate),
  ]);



  return {one ,daily ,weekly,monthly};
}
