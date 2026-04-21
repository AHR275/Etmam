// import pool from "../../shared/databases/db.js";

// export async function ensureTaskStatusSchema() {

//   await pool.query(`
//     DO $$
//     BEGIN
//       IF to_regclass('public.task_completions') IS NOT NULL THEN
//         INSERT INTO task_status_history (task_id, status, date)
//         SELECT tc.task_id, 'completed'::task_status, tc.completed_on::date
//         FROM task_completions tc
//         ON CONFLICT (task_id, date) DO NOTHING;
//       END IF;
//     END $$;
//   `);
// }
