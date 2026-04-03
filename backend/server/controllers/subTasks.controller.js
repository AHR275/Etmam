import pool from "../../shared/databases/db.js";

export async function createSubTask(req, res) {
  try {
    const { title, task_id } = req.body;

    const result = await pool.query(
      `
      INSERT INTO sub_tasks (
        title,
        task_id
      )
      VALUES (
        $1,$2
      )
      RETURNING *
      `,
      [title, task_id]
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
}

export async function getSubTasks(req, res) {
  try {
    const { task_id } = req.query;

    const result = await pool.query(
      `
      SELECT
        id,
        title,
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
}

export async function updateSubTask(req, res) {
  try {
    const { id } = req.query;
    const { title } = req.body;

    const result = await pool.query(
      `
      UPDATE sub_tasks SET
        title=$1,
        updated_at = Now()
      WHERE id=$2
      RETURNING *
      `,
      [title, id]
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
}

export async function deleteSubTask(req, res) {
  try {
    const { id } = req.query;

    const result = await pool.query(
      `
      DELETE FROM sub_tasks
      WHERE id=$1
      RETURNING *
      `,
      [id]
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
}
