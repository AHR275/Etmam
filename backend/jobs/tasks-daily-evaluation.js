import pool from "../shared/databases/db.js";
import { GetTodayTasks } from "./getTodayTasks.js";


async function isAllTasksCompletedWithDue(todayTasks) {
  const {one, daily, weekly, monthly} = todayTasks;

  console.log("one:=> ",one);
  console.log("daily:=> ",daily);
  console.log("weekly:=> ",weekly);
  console.log("monthly:=> ",monthly);
  
  const totalDue = one.dueTasks.length + daily.dueTasks.length + weekly.dueTasks.length + monthly.dueTasks.length;
  const totalMissed = one.missedTasks.length + daily.missedTasks.length + weekly.missedTasks.length + monthly.missedTasks.length;
  console.log("totalDue:=> ",totalDue);
  console.log("totalMissed:=> ",totalMissed);

  

  return { totalDue, totalMissed, ok: totalDue > 0 && totalMissed === 0 };
}

export default async function DailyEvaluation(user,prevDate,todayTasks) {
  const {totalDue,totalMissed,ok}=await isAllTasksCompletedWithDue(todayTasks)
  // if(!ok){
  //   return console.error("it is not ok ")
  // }
  if (totalDue === 0) return; // ✅ safety guard
  const totalDone= totalDue- totalMissed;
  let status; 
  if(totalDone===0){ status = 'missing';}
  else{
    if(totalDone===totalDue){ status='all_done'}
    else{ status='partial_done'}
  } 

  console.log(`1-tdu: ${totalDue}\n 
    2-tm: ${totalMissed}\n
    3-tdo: ${totalDone}`)

  await pool.query(`
      INSERT INTO tasks_daily_evaluation
      (user_id, day, total_due_tasks, total_done_tasks, status)
      VALUES ($1, $2, $3, $4, $5)
    
    
    `,[user.id, prevDate, totalDue,totalDone,status])

  
  
}