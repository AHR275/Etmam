import express from "express";
import pool from "../../shared/databases/db.js";
// import { fromBody, toTask } from "../models.model.js";
import { requireAuth } from "../middleware/checkAuth.js";

// const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
const SubTasksRoutes = express.Router();

/*----- subs  tasks---*/
SubTasksRoutes.post("/",requireAuth, async (req, res) => {
  try {
    const user_id = req.user?.userId; // from auth middleware
    

    const {
      title,
      description,
      task_id

    } = req.body;

    // const local_due_at = new Date(due_at).toLocaleString("en-US", {
    //   timeZone: timeZone,
    // });

    const result = await pool.query(
      `
      INSERT INTO sub_tasks (

        title,
        description,
        task_id 
      )
      VALUES (
        $1,$2,$3
      )
      RETURNING *
      `,
      [
      
        title,
        description,
        task_id
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
     console.error("Create  sub task error:", error);

  return res.status(500).json({
    error: "Failed to create sub task",
    detail: error.message,
    code: error.code,
  });
  }
});



// get  sub tasks
SubTasksRoutes.get("/", requireAuth,async (req, res) => {
  try {
    const {task_id} = req.query
    const user_id = req.user?.userId; // from auth middleware

;

    const result = await pool.query(
      `
      SELECT 
        id, 
      
        title,
        description,
        task_id 


       FROM sub_tasks WHERE task_id=$1 ORDER BY created_at
      `,
      [task_id]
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



SubTasksRoutes.patch("/",requireAuth, async (req, res) => {
  try {
    const userId=req.user?.userId
    const {id} = req.query; // from auth middleware

    const {
      title,
      description,
 
    } = req.body;

    // const local_due_at = new Date(due_at).toLocaleString("en-US", {
    //   timeZone: timeZone,
    // });

    const result = await pool.query(
      `
      UPDATE  sub_tasks SET 
        
        
        title=$1,
        description=$2,
        updated_at = Now()

        WHERE id=$3
      

      RETURNING *
      `,
      [

        title,
        description,
        id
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



SubTasksRoutes.delete("/",requireAuth, async (req, res) => {
  try {
    const {id} = req.query; // from auth middleware
    console.log(id);

    const user_id = req.user?.userId;


    const result = await pool.query(
      `
      DELETE FROM   sub_tasks  
        WHERE id=$1
      RETURNING * `,
      [
        id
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

export default SubTasksRoutes;
