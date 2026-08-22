import ENV from "../../shared/config.js";
import pool from "../../shared/databases/db.js";
import sendEmail from "../../shared/resend.js";
import { taskStatusChangedEmailTemplate } from "../../templates/assignTask.temp.js";
import {
  DEFAULT_TASK_STATUS,
  canTransitionTaskStatus,
  getLatestTaskStatusRecord,
  getTaskStatusRecordForDate,
  isValidTaskStatus,
  normalizeTaskStatusHistory,
} from "../helpers/tasks.helper.js";
import { getTaskById, getTaskByIdForUser } from "../services/task.service.js";
import { getTeamById } from "../services/teams/team.service.js";
import { getUserProfile } from "../services/users.service.js";

async function getOwnedTask(taskId, userId) {
  const result = await pool.query(
    `
    SELECT t.id, t.user_id, t.title
    FROM tasks t 
    LEFT JOIN task_assignments  ta
    ON ta.task_id = t.id
    WHERE t.id = $1 
    AND
     (t.user_id = $2
        OR 
      ta.assigned_to =$2)

    LIMIT 1
    `,
    [taskId, userId]
  );

  return result.rows[0] ?? null;
}

async function getStatusHistoryRows(taskId) {
  const result = await pool.query(
    `
    SELECT
      status,
      date::text AS status_date, 
      compensation_date::text as compensationDate
    FROM task_status_history
    WHERE task_id = $1
    ORDER BY date DESC
    `,
    [taskId]
  );

  return result.rows;
}

export async function createTaskStatusHistoryEntry(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;
    const nextStatus = String(req.body?.status || "").trim();
    const requestedDate = String(req.body?.date || "").trim();
    const compensationDate = req.body?.compensationDate||null;

    // console.log("stage 1 ");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid status date",
      });
    }
    
    // console.log("stage 2");
    if (!isValidTaskStatus(nextStatus)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid task status",
      });
    }
    // console.log("stage 3 ");
    
    const simpTask = await getOwnedTask(taskId, userId);
    if (!simpTask) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }
    // console.log("stage 4 ");
    
    const currentRows = await getStatusHistoryRows(taskId);
    const currentStatusForRequestedDate =
    getTaskStatusRecordForDate(currentRows, requestedDate)?.status ?? null;
    
    // console.log("stage 5 ");
    // if (!canTransitionTaskStatus(currentStatusForRequestedDate, nextStatus)) {
    //   return res.status(409).json({
    //     ok: false,
    //     message: `Cannot change task status from ${currentStatusForRequestedDate} to ${nextStatus}`,
    //   });
    // }

    const result = await pool.query(
      `
      INSERT INTO task_status_history (task_id, status, date,compensation_date)
      VALUES ($1, $2::task_status, $3::date , $4::date)
      ON CONFLICT (task_id, date)
      DO UPDATE SET
        status = EXCLUDED.status
      RETURNING
        task_id,
        status,
        date::text AS status_date,
        compensation_date::text 
      `,
      [taskId, nextStatus, requestedDate ,compensationDate]
    );
    const testTask= (await getTaskById({taskId}));
    if(testTask?.scope?.type ==='team'){
      const task = await getTaskByIdForUser({taskId});
      const user = await getUserProfile(task?.scope?.assignment?.assignedTo);
      const completer = await getUserProfile(userId)
      const email = user?.contacts.find(c=> c.type==='email').value;
      const team = getTeamById(task?.scope?.id)
      sendEmail({to:email, subject:`A task has been ${nextStatus}`, 
        html: taskStatusChangedEmailTemplate({
          taskTitle:task?.title, 
          taskUrl:ENV.VITE_API_URL, 
          teamName: team?.name, 
          completedBy: completer?.name ,
          status: nextStatus, 
        })
  
      })
    }
    const task = await getTaskByIdForUser({taskId});

    // console.log("inserted or updated ");
    

    const nextRows = await getStatusHistoryRows(taskId);
    const latestStatus =
      getLatestTaskStatusRecord(nextRows) ?? {
        status: DEFAULT_TASK_STATUS,
        status_date: null,
        compensationDate: null,
      };

    return res.status(201).json({
      ok: true,
      taskId,
      statusEntry: result.rows[0],
      latestStatus,
    });
  } catch (error) {
    console.error("create task status history entry error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to update task status",
    });
  }
}

export async function getTaskStatusHistory(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;

    const task = await getOwnedTask(taskId, userId);
    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }

    const rows = await getStatusHistoryRows(taskId);

    return res.json({
      ok: true,
      taskId,
      history: normalizeTaskStatusHistory(rows),
    });
  } catch (error) {
    console.error("get task status history error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to load task status history",
    });
  }
}

export async function getTaskLatestStatus(req, res) {
  try {
    const taskId = req.params.id;
    const userId = req.user?.userId;

    const task = await getOwnedTask(taskId, userId);
    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Task not found",
      });
    }

    const rows = await getStatusHistoryRows(taskId);
    const latestStatus = getLatestTaskStatusRecord(rows) ?? {
      status: DEFAULT_TASK_STATUS,
      status_date: null,
      changed_at: null,
    };

    return res.json({
      ok: true,
      taskId,
      latestStatus,
    });
  } catch (error) {
    console.error("get task latest status error:", error);
    return res.status(500).json({
      ok: false,
      message: "Failed to load latest task status",
    });
  }
}
