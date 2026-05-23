import pool from "../shared/databases/db.js";

function getLocalDateISO(timeZone, date = new Date()) {
  const d = date ? new Date(date) : new Date();

  if (typeof timeZone !== "string" || timeZone.length === 0) {
    throw new Error(`Invalid timeZone: ${timeZone}`);
  }

  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function prevDateISO(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

// --------------------- STATUS GROUPS ---------------------

const completedStatuses  = ['completed', 'overdued', 'progressing'];
const incompleteStatuses = ['waiting', 'missed', 'delayed'];
// 'moved_from' is intentionally excluded from both — ignored in all checks

// --------------------- COUNTS ---------------------

// -------------------- completion condition ------------ 
const completionCondition = `
  EXISTS (
    SELECT 1 FROM task_status_history tc
    WHERE tc.task_id = t.id
      AND tc.date::date = $2::date
      AND tc.status = ANY(ARRAY['${completedStatuses[0]}', '${completedStatuses[1]}', '${completedStatuses[2]}'])
  )
`;

const incompletionCondition = `
  EXISTS (
    SELECT 1 FROM task_status_history tc
    WHERE tc.task_id = t.id
      AND tc.date::date = $2::date
      AND tc.status = ANY(ARRAY['${incompleteStatuses[0]}', '${incompleteStatuses[1]}', '${incompleteStatuses[2]}'])
  )
`;



async function OneTimeCounts(user, prevDate) {
  try {
    const doneRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
      WHERE t.user_id = $1
        AND t.type = 'one_time'
        AND t.due_at::date = $2::date
        AND ${completionCondition}
            ;
      `,
      [user.id, prevDate]
    );

    const missedRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
      WHERE t.user_id = $1
        AND t.type = 'one_time'
        AND t.due_at::date = $2::date
        AND (
          ${incompletionCondition}
          OR NOT 
          ${completionCondition}
        )
          ;
      `,
      [user.id, prevDate]
    );

    return { doneTasks: doneRows.rows, missedTasks: missedRows.rows };
  } catch (error) {
    console.error("OneTimeCounts:", error.message);
    return { doneTasks: [], missedTasks: [] };
  }
}

async function DailyCounts(user, prevDate) {
  try {
    const doneRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
        AND ${completionCondition};
      `,
      [user.id, prevDate]
    );

    const missedRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
        AND (
          ${incompletionCondition}
          OR NOT 
          ${completionCondition}
        )
          ;
      `,
      [user.id, prevDate]
    );

    return { doneTasks: doneRows.rows, missedTasks: missedRows.rows };
  } catch (error) {
    console.error("DailyCounts:", error.message);
    return { doneTasks: [], missedTasks: [] };
  }
}

async function WeeklyCounts(user, prevDate) {
  try {
    const weekDay = new Date(prevDate + "T12:00:00Z").getUTCDay();
    const iso = weekDay === 0 ? 7 : weekDay;

    const doneRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
        AND ${completionCondition};
      `,
      [user.id, prevDate, iso]
    );

    const missedRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
        AND (
          ${incompletionCondition}
          OR NOT 
          ${completionCondition}
        )
            ;
      `,
      [user.id, prevDate, iso]
    );

    return { doneTasks: doneRows.rows, missedTasks: missedRows.rows };
  } catch (error) {
    console.error("WeeklyCounts:", error.message);
    return { doneTasks: [], missedTasks: [] };
  }
}

async function MonthlyCounts(user, prevDate) {
  try {
    const doneRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
            EXTRACT(DAY FROM (date_trunc('month', $2::date) + INTERVAL '1 month - 1 day'))::int
          )
        )
        AND ${completionCondition};
      `,
      [user.id, prevDate]
    );

    const missedRows = await pool.query(
      `
      SELECT t.id, t.category_id
      FROM tasks t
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
            EXTRACT(DAY FROM (date_trunc('month', $2::date) + INTERVAL '1 month - 1 day'))::int
          )
        )
        AND (
          ${incompletionCondition}
          OR NOT 
          ${completionCondition}
        )
          ;
      `,
      [user.id, prevDate]
    );

    return { doneTasks: doneRows.rows, missedTasks: missedRows.rows };
  } catch (error) {
    console.error("MonthlyCounts:", error.message);
    return { doneTasks: [], missedTasks: [] };
  }
}

// --------------------- 5TH BUCKET: STATUS-BASED (any task with a status on prevDate) ---------------------

async function StatusBasedCounts(user, prevDate) {
  try {
    // Done: has a completed-group status on prevDate
      const doneRows = await pool.query(
    `
    SELECT DISTINCT t.id, t.category_id
    FROM tasks t
    WHERE t.user_id = $1
      AND ${completionCondition};
    `,
    [user.id, prevDate]
  );

    // Missed: has an incomplete-group status on prevDate AND no completed-group status
    const missedRows = await pool.query(
  `
  SELECT DISTINCT t.id, t.category_id
  FROM tasks t
  WHERE t.user_id = $1
    AND ${incompletionCondition};
  `,
  [user.id, prevDate]
);

    return { doneTasks: doneRows.rows, missedTasks: missedRows.rows };
  } catch (error) {
    console.error("StatusBasedCounts:", error.message);
    return { doneTasks: [], missedTasks: [] };
  }
}

// --------------------- ENTRYPOINT ---------------------

function removeDuplicateStatusTasks(baseBuckets, statusBased) {
  const countedIds = new Set([
    ...baseBuckets.one.doneTasks,
    ...baseBuckets.one.missedTasks,

    ...baseBuckets.daily.doneTasks,
    ...baseBuckets.daily.missedTasks,

    ...baseBuckets.weekly.doneTasks,
    ...baseBuckets.weekly.missedTasks,

    ...baseBuckets.monthly.doneTasks,
    ...baseBuckets.monthly.missedTasks,
  ].map(task => task.id));

  return {
    doneTasks: statusBased.doneTasks.filter(
      task => !countedIds.has(task.id)
    ),

    missedTasks: statusBased.missedTasks.filter(
      task => !countedIds.has(task.id)
    ),
  };
}
export async function GetTodayTasks(user, prevDate) {
  const [one, daily, weekly, monthly, rawStatusBased] = await Promise.all([
    OneTimeCounts(user, prevDate),
    DailyCounts(user, prevDate),
    WeeklyCounts(user, prevDate),
    MonthlyCounts(user, prevDate),
    StatusBasedCounts(user, prevDate),
  ]);

  const statusBased = removeDuplicateStatusTasks(
    { one, daily, weekly, monthly },
    rawStatusBased
  );

  return { one, daily, weekly, monthly, statusBased };
}