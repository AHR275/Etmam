import pool from "../shared/databases/db.js";
import { GetTodayTasks } from "./getTodayTasks.js";


async function isAllTasksCompletedWithDue(todayTasks) {
   const {one, daily, weekly, monthly , statusBased} = todayTasks;

  const totalDone = one.doneTasks.length + daily.doneTasks.length + weekly.doneTasks.length + monthly.doneTasks.length+ statusBased.doneTasks.length ;
  const totalMissed = one.missedTasks.length + daily.missedTasks.length + weekly.missedTasks.length + monthly.missedTasks.length  + statusBased.missedTasks.length;


  return { totalDone, totalMissed, ok: totalDone > 0 && totalMissed === 0 };
}

export default async function DailyEvaluation(user,prevDate,todayTasks) {
  const {totalDone,totalMissed,ok}=await isAllTasksCompletedWithDue(todayTasks)
  // if(!ok){
  //   return console.error("it is not ok ")
  // }
  // const totalDone= totalDue- totalMissed;
  const totalDue  = totalDone + totalMissed;
  if (totalDue === 0) return; // ✅ safety guard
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