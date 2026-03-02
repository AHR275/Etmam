import express from "express";
import pool from "../../shared/databases/db.js";
// import { fromBody, toTask } from "../models.model.js";
import { requireAuth } from "../middleware/checkAuth.js";

// const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
const TasksRoutes = express.Router();

/*-- main tasks--*/
TasksRoutes.post("/",requireAuth, async (req, res) => {
  try {
    const user_id = req.user?.userId; // from auth middleware

    const {
      title,
      description,
      difficulty,
      importance,
      category_id,

      type,
      due_at,
      time_of_day,

      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      recurrence_start_date,
      recurrence_end_date,
      recurrence_anchor_date,

      reminder
    } = req.body;

    // const local_due_at = new Date(due_at).toLocaleString("en-US", {
    //   timeZone: timeZone,
    // });

    const result = await pool.query(
      `
      INSERT INTO tasks (
        user_id,
        category_id,
        title,
        description,
        difficulty,
        importance,
        type,
        due_at,
        time_of_day,
        recurrence_frequency,
        recurrence_interval,
        recurrence_by_weekday,
        recurrence_by_monthday,
        recurrence_start_date,
        recurrence_end_date,
        recurrence_anchor_date,
        reminder_enabled,
        reminder_before_minutes
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,
        $10,$11,$12,$13,$14,$15,$16,$17,$18
      )
      RETURNING *
      `,
      [
        user_id,
        category_id,
        title,
        description,
        difficulty,
        importance,
        type,
        due_at ?? null,
        time_of_day ?? null,
        recurrence_frequency ?? null,
        recurrence_interval ?? 0,
        recurrence_by_weekday ?? null,
        recurrence_by_monthday ?? null,
        recurrence_start_date ?? null,
        recurrence_end_date ?? null,
        recurrence_anchor_date ?? null,
        reminder?.enabled ?? false,
        reminder?.enabled ? Number(reminder.before_minutes) : null,
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
     console.error("Create task error:", error);

  return res.status(500).json({
    error: "Failed to create task",
    detail: error.message,
    code: error.code,
  });
  }
});

// get tasks
TasksRoutes.get("/", requireAuth,async (req, res) => {
  try {
    const user_id = req.user?.userId; // from auth middleware

;

    const result = await pool.query(
      `
      SELECT 
        id, 
        user_id,
        category_id,
        title,
        description,
        difficulty,
        importance,
        type,
        due_at,
        time_of_day,
        recurrence_frequency,
        recurrence_interval,
        recurrence_by_weekday,
        recurrence_by_monthday,
        recurrence_start_date,
        recurrence_end_date,
        recurrence_anchor_date,
        reminder_enabled,
        reminder_before_minutes
       FROM tasks WHERE user_id=$1
        ORDER BY time_of_day;
      `,
      [
        user_id,]
    );

     

    return res.json(result.rows);
  } catch (error) {
     console.error("Create task error:", error);

  return res.status(500).json({
    error: "Failed to create task",
    detail: error.message,
    code: error.code,
  });
  }
});



TasksRoutes.patch("/",requireAuth, async (req, res) => {
  try {
    const userId=req.user?.userId
    const {id} = req.query; // from auth middleware
    console.log("qureiry id : " , id );

    const {
      title,
      description,
      difficulty,
      importance,
      category_id,

      type,
      due_at,
      time_of_day,

      recurrence_frequency,
      recurrence_interval,
      recurrence_by_weekday,
      recurrence_by_monthday,
      recurrence_start_date,
      recurrence_end_date,
      recurrence_anchor_date,

      reminder
    } = req.body;

    // const local_due_at = new Date(due_at).toLocaleString("en-US", {
    //   timeZone: timeZone,
    // });

    const result = await pool.query(
      `
      UPDATE  tasks SET 
        
        
        title=$1,
        description=$2,
        difficulty=$3,
        importance=$4,
        type=$5,
        due_at=$6,
        time_of_day=$7,
        recurrence_frequency=$8,
        recurrence_interval=$9,
        recurrence_by_weekday=$10,
        recurrence_by_monthday=$11,
        recurrence_start_date=$12,
        recurrence_end_date=$18,
        recurrence_anchor_date=$13,
        reminder_enabled=$14,
        reminder_before_minutes=$15::int , 
        category_id=$16

        WHERE id=$17 AND user_id=$19
      

      RETURNING *
      `,
      [

        title,
        description,
        difficulty,
        importance,
        type,
        due_at ?? null,
        time_of_day ?? null,
        recurrence_frequency ?? null,
        recurrence_interval ?? 0,
        recurrence_by_weekday ?? null,
        recurrence_by_monthday ?? null,
        recurrence_start_date ?? null,
        recurrence_anchor_date ?? null,
        reminder?.enabled ?? false,
        reminder?.enabled ? Number(reminder.before_minutes) : null,
        category_id,
        id,
        recurrence_end_date ?? null,
        userId
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
     console.error("Update task error:", error);

  return res.status(500).json({
    error: "Failed to update task",
    detail: error.message,
    code: error.code,
  });
  }
});



TasksRoutes.delete("/",requireAuth, async (req, res) => {
  try {
    const {id} = req.query; // from auth middleware

    const user_id = req.user?.userId;


    const result = await pool.query(
      `
      DELETE FROM   tasks  
        WHERE id=$1 AND user_id=$2
      RETURNING * `,
      [
        id, user_id
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
     console.error("Delete task error:", error);

  return res.status(500).json({
    error: "Failed to delete task",
    detail: error.message,
    code: error.code,
  });
  }
});









export default TasksRoutes;
