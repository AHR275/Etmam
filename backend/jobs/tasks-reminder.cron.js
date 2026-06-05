import ENV from "../shared/config.js";
import pool from "../shared/databases/db.js";
import sendEmail from "../shared/resend.js";
import sendWhatsApp from "../shared/whatsapp.js";
// import { createNotification } from "../shared/notification.js";
// import { NotificationTypes } from "../shared/notification.js";
import { createNotification } from "./notifications.js";
import { NotificationTypes } from "./notifications.js";
import { renderTaskReminderHtml ,  renderTaskReminderWhatsapp } from "../templates/taskRiminder.js";

const WINDOW_MINUTES = 12;

// ======================================================
// DATE HELPERS
// ======================================================

function getLocalDateISO(timeZone, date = new Date()) {
  const d = new Date(date);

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

function isoWeekdayFromISODate(isoDateStr) {
  const weekDay = new Date(
    isoDateStr + "T12:00:00Z"
  ).getUTCDay();

  return weekDay === 0 ? 7 : weekDay;
}



async function getActiveContacts(userId) {
  const res = await pool.query(
    `
    SELECT
      contact_type,
      contact_value
    FROM contacts
    WHERE user_id = $1
      AND is_verified = TRUE
      AND is_enabled = TRUE
    `,
    [userId]
  );

  return res.rows;
}

// ======================================================
// STATUS GROUPS
// ======================================================

const completedStatuses = [
  "completed",
  "overdued",
  "progressing",
];

const incompleteStatuses = [
  "waiting",
  "missed",
  "delayed",
];

// ======================================================
// SHARED STATUS CONDITIONS
// ======================================================

const completionCondition = `
  EXISTS (
    SELECT 1
    FROM task_status_history tc
    WHERE tc.task_id = t.id
      AND tc.date::date = $2::date
      AND tc.status = ANY(
        ARRAY[
          '${completedStatuses[0]}',
          '${completedStatuses[1]}',
          '${completedStatuses[2]}'
        ]
      )
  )
`;

// ======================================================
// REMINDER TIME LOGIC
// ======================================================

// IMPORTANT:
// This assumes:
// tasks.time_of_day => TIME column
//
// Example:
// 08:30:00
//
// NOT timestamp/timestamptz

const TASK_TIME_SQL = `
  (
    ($2::date + t.time_of_day::time)
    AT TIME ZONE $3
  )
`;

const REMIND_TIME_SQL = `
  (
    ${TASK_TIME_SQL}
    -
    (
      COALESCE(t.reminder_before_minutes, 0)
      || ' minutes'
    )::interval
  )
`;

const REMIND_WINDOW_SQL = `
  ${REMIND_TIME_SQL} >= NOW()
  AND
  ${REMIND_TIME_SQL} < NOW() + INTERVAL '${WINDOW_MINUTES} minutes'
`;

// ======================================================
// REMINDER RULES
// ======================================================

const REMINDER_GUARDS_SQL = `
  t.reminder_enabled = TRUE
  AND NOT ${completionCondition}
`;

// ======================================================
// BASE SELECT
// ======================================================

const BASE_SELECT_SQL = `
  SELECT
    t.id,
    t.user_id,
    t.title,
    t.description,
    t.importance,
    t.difficulty,

    t.type,

    t.time_of_day,
    t.due_at,

    t.recurrence_frequency,
    t.recurrence_interval,
    t.recurrence_start_date,
    t.recurrence_end_date,
    t.recurrence_anchor_date,
    t.recurrence_by_weekday,

    t.reminder_before_minutes,

    c.name AS category_name,

    ${REMIND_TIME_SQL} AS remind_time

  FROM tasks t

  LEFT JOIN categories c
    ON c.id = t.category_id
`;

// ======================================================
// ONE TIME
// ======================================================

export async function dueOneTimeToday(
  userId,
  todayLocal,
  timezone
) {
  const sql = `
    ${BASE_SELECT_SQL}

    WHERE t.user_id = $1

      AND t.type = 'one_time'

      AND t.due_at::date = $2::date

      AND ${REMINDER_GUARDS_SQL}

      AND ${REMIND_WINDOW_SQL}

    ORDER BY remind_time ASC
  `;

  const res = await pool.query(sql, [
    userId,
    todayLocal,
    timezone,
  ]);

  return res.rows;
}

// ======================================================
// DAILY
// ======================================================

export async function dueDailyToday(
  userId,
  todayLocal,
  timezone
) {
  const sql = `
    ${BASE_SELECT_SQL}

    WHERE t.user_id = $1

      AND t.type = 'recurring'

      AND t.recurrence_frequency = 'daily'

      AND t.recurrence_start_date <= $2::date

      AND (
        t.recurrence_end_date IS NULL
        OR t.recurrence_end_date >= $2::date
      )

      AND (
        (
          (
            $2::date
            -
            COALESCE(
              t.recurrence_anchor_date,
              t.recurrence_start_date
            )
          )::int

          % COALESCE(
              t.recurrence_interval,
              1
            )
        ) = 0
      )

      AND ${REMINDER_GUARDS_SQL}

      AND ${REMIND_WINDOW_SQL}

    ORDER BY remind_time ASC
  `;

  const res = await pool.query(sql, [
    userId,
    todayLocal,
    timezone,
  ]);

  return res.rows;
}

// ======================================================
// WEEKLY
// ======================================================

export async function dueWeeklyToday(
  userId,
  todayLocal,
  timezone
) {
  const iso = isoWeekdayFromISODate(todayLocal);

  const sql = `
    ${BASE_SELECT_SQL}

    WHERE t.user_id = $1

      AND t.type = 'recurring'

      AND t.recurrence_frequency = 'weekly'

      AND t.recurrence_start_date <= $2::date

      AND (
        t.recurrence_end_date IS NULL
        OR t.recurrence_end_date >= $2::date
      )

      AND (
        (
          (
            (
              $2::date
              -
              COALESCE(
                t.recurrence_anchor_date,
                t.recurrence_start_date
              )
            )::int / 7
          )

          % COALESCE(
              t.recurrence_interval,
              1
            )
        ) = 0
      )

      AND $4 = ANY(t.recurrence_by_weekday)

      AND ${REMINDER_GUARDS_SQL}

      AND ${REMIND_WINDOW_SQL}

    ORDER BY remind_time ASC
  `;

  const res = await pool.query(sql, [
    userId,
    todayLocal,
    timezone,
    iso,
  ]);

  return res.rows;
}

// ======================================================
// MONTHLY
// ======================================================

export async function dueMonthlyToday(
  userId,
  todayLocal,
  timezone
) {
  const sql = `
    ${BASE_SELECT_SQL}

    WHERE t.user_id = $1

      AND t.type = 'recurring'

      AND t.recurrence_frequency = 'monthly'

      AND t.recurrence_start_date <= $2::date

      AND (
        t.recurrence_end_date IS NULL
        OR t.recurrence_end_date >= $2::date
      )

      AND (
        (
          (
            (
              EXTRACT(YEAR FROM $2::date)::int
              -
              EXTRACT(
                YEAR FROM COALESCE(
                  t.recurrence_anchor_date,
                  t.recurrence_start_date
                )
              )::int
            ) * 12
          )

          +

          (
            EXTRACT(MONTH FROM $2::date)::int
            -
            EXTRACT(
              MONTH FROM COALESCE(
                t.recurrence_anchor_date,
                t.recurrence_start_date
              )
            )::int
          )

        )

        % COALESCE(
            t.recurrence_interval,
            1
          )

      ) = 0

      AND (
        EXTRACT(DAY FROM $2::date)::int
        =
        LEAST(
          EXTRACT(
            DAY FROM COALESCE(
              t.recurrence_anchor_date,
              t.recurrence_start_date
            )
          )::int,

          EXTRACT(
            DAY FROM (
              date_trunc('month', $2::date)
              + INTERVAL '1 month - 1 day'
            )
          )::int
        )
      )

      AND ${REMINDER_GUARDS_SQL}

      AND ${REMIND_WINDOW_SQL}

    ORDER BY remind_time ASC
  `;

  const res = await pool.query(sql, [
    userId,
    todayLocal,
    timezone,
  ]);

  return res.rows;
}


// ======================================================
// STATUS-BASED TASKS
// ======================================================
//
// These are tasks that may NOT belong to:
// - one_time
// - daily
// - weekly
// - monthly
//
// BUT still have a status today.
//
// Example:
// moved tasks
// manually inserted statuses
// custom workflows
//
// We ONLY remind tasks that:
//
// - have incomplete-group statuses
// - do NOT have completed-group statuses
//

export async function dueStatusBasedToday(
  userId,
  todayLocal,
  timezone
) {
  const sql = `
    ${BASE_SELECT_SQL}

    WHERE t.user_id = $1

      AND ${REMINDER_GUARDS_SQL}

      -- task has incomplete-like status today
      AND EXISTS (
        SELECT 1
        FROM task_status_history tc
        WHERE tc.task_id = t.id
          AND tc.date::date = $2::date
          AND tc.status = ANY(
            ARRAY[
              '${incompleteStatuses[0]}',
              '${incompleteStatuses[1]}',
              '${incompleteStatuses[2]}'
            ]
          )
      )

      -- still inside reminder window
      AND ${REMIND_WINDOW_SQL}

    ORDER BY remind_time ASC
  `;

  const res = await pool.query(sql, [
    userId,
    todayLocal,
    timezone,
  ]);

  return res.rows;
}

// ======================================================
// MAIN REMINDER RUNNER
// ======================================================

async function tasksReminder() {
  try {
   const usersRes = await pool.query(`
      SELECT u.id, u.username, u.timezone,
            json_agg(json_build_object(
              'contact_type', c.contact_type,
              'contact_value', c.contact_value
            )) AS contacts
      FROM users u
      JOIN contacts c ON c.user_id = u.id
      WHERE c.is_verified = TRUE AND c.is_enabled = TRUE
      GROUP BY u.id;
  `);

    for (const user of usersRes.rows) {
      const contacts = user.contacts
        if (contacts.length === 0) {
          continue;
        }
      try {
        console.log(
          `Processing reminders for ${user.username}`
        );

        const todayLocal = getLocalDateISO(
          user.timezone
        );

        const [
          oneTime,
          daily,
          weekly,
          monthly,
          statusBased,
        ] = await Promise.all([
          dueOneTimeToday(
            user.id,
            todayLocal,
            user.timezone
          ),

          dueDailyToday(
            user.id,
            todayLocal,
            user.timezone
          ),

          dueWeeklyToday(
            user.id,
            todayLocal,
            user.timezone
          ),

          dueMonthlyToday(
            user.id,
            todayLocal,
            user.timezone
          ),

          dueStatusBasedToday(
            user.id,
            todayLocal,
            user.timezone
          ),
        ]);

        const rawDue = [
          ...oneTime,
          ...daily,
          ...weekly,
          ...monthly,
          ...statusBased,
        ];

        // remove duplicates
        const dueMap = new Map();

        for (const task of rawDue) {
          dueMap.set(task.id, task);
        }

        const due = [...dueMap.values()];

        console.log({
          user: user.username,
          todayLocal,
          reminders: due.length,
        });

        if (due.length === 0) {
          continue;
        }
        

        for (const task of due) {
          try {
            console.log("Sending reminder:", {
              task: task.title,
              remind_time: task.remind_time,
            });
            const reminderData = {
              username: user.username,
              taskTitle: task.title,
              taskDescription: task.description,
              dueAt: task.time_of_day,
              categoryName: task.category_name,
              importance: task.importance,
              difficulty: task.difficulty,
              openAppUrl:
                ENV.VITE_APP_URL ||
                "https://etmam.app",
            };

            const html = renderTaskReminderHtml(reminderData);
            const message =renderTaskReminderWhatsapp(reminderData);


         

            for (const contact of contacts) {
              try{

                switch (contact.contact_type) {
                  case "email":
                    await sendEmail({
                      to: contact.contact_value,
                      subject: `Reminder: ${task.title}`,
                      html,
                    });
                    break;
  
                  case "whatsapp":
                    // await sendWhatsApp({
                    //   to: contact.contact_value,
                    //   message,
                    // });



                    break;
                }
              }catch (channelError) {
                  console.error(
                    `${contact.contact_type} failed`,
                    channelError
                  );
              }

              // console.log(
              //   `Reminder sent to ${contact.contact_type}: ${contact.contact_value}`
              // );

              createNotification(
                {
                  userId:user.id, 
                  notificationType: NotificationTypes.TASK_DUE_SOON , 
                  title: "Task Reminder", 
                  message: message
                }
              );



            }

          } catch (notificationError) {
            console.error(
              "Notification  send failed:",
              {
                user: user.username,
                task: task.title,
                error: notificationError.message,
              }
            );
          }
        }
      } catch (userError) {
        console.error(
          "User processing failed:",
          {
            user: user.username,
            error: userError.message,
          }
        );
      }
    }

    console.log("Task reminders finished");
  } catch (error) {
    console.error(
      "tasksReminder fatal error:",
      error
    );

    process.exit(1);
  }
}

// ======================================================
// RUN
// ======================================================

tasksReminder();