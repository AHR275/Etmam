import express from "express";
import pool from "../../shared/databases/db.js";
// import { fromBody, toTask } from "../models.model.js";
import { requireAuth } from "../middleware/checkAuth.js";

// const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
const EvaluationRoutes = express.Router();

EvaluationRoutes.get("/",requireAuth,async(req ,res)=>{
    const userId= req.user?.userId; 
    const {from , to }= req.body
    res = await pool.query(`
        SELECT total_due_tasks , total_done_tasks, status  
        FROM  tasks_daily_evaluation
        WHERE 
        user_id=$1 
        AND 
        $2 < Now() <$3 ; 
        `,[userId,from,to])
})