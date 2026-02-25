import express from "express";
import pool from "../../shared/databases/db.js";
// import { fromBody, toTask } from "../models.model.js";
import { requireAuth } from "../middleware/checkAuth.js";

// const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
const EvaluationRoutes = express.Router();
EvaluationRoutes.get("/daily/:from/:to", requireAuth, async (req, res) => {
  const userId = req.user?.userId;
  const { from, to } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT day, total_due_tasks, total_done_tasks, status
      FROM tasks_daily_evaluation
      WHERE user_id = $1
        AND day BETWEEN $2::date AND $3::date
      ORDER BY day ASC;
      `,
      [userId, from, to]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
});


EvaluationRoutes.get("/category",requireAuth,async(req,res)=>{
  const userId = req.user?.userId;

    try {
    const result = await pool.query(
      `
      SELECT 
      c.name ,
      c.color, 
      tce.total_due_tasks, tce.total_done_tasks
      FROM 
      categories c  
        JOIN tasks_category_evaluation tce 
        ON tce.category_id = c.id 
      WHERE c.user_id = $1  

      ORDER BY c.created_at ASC;
      `,
      [userId]
    );

    return res.json(result.rows);
  } catch (error) {
  console.error("EVAL CATEGORY ERROR:", error.message, error.code);
  return res.status(500).json({ error: error.message });

  }

})


export default EvaluationRoutes; 