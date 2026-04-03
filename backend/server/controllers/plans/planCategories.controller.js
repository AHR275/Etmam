import pool from "../../../shared/databases/db.js";

// Function to create a category
export async function createPlanCategory(req, res) {
  try {
    const { name, color } = req.validatedCategory;
    const user_id = req.user?.userId;
    const {planId}= req.body ; 

    const created = await pool.query(
      `INSERT INTO plan_categories (name, plan_id, color)
       VALUES ($1,$2,$3)
       RETURNING id, name, plan_id, color`,
      [name, planId, color]
    );

    return res.status(201).json(created);
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);
    return res.status(500).json({ ok: false, message: error.message });
  }
}

// Function to get categories
export async function getPlanCategories(req, res) {
  try {
    const user_id = req.user?.userId;
    const result = await pool.query(
      "SELECT id, name, color FROM plan_categories WHERE user_id = $1",
      [user_id]
    );

    return res.json(result.rows); // always array
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}

// Function to update a category
export async function updatePlanCategory(req, res) {
  try {
    const { id } = req.query;
    const { name, color } = req.body;
    const result = await pool.query(
      "UPDATE plan_categories SET name = $1, color = $2 WHERE id = $3 RETURNING name, color",
      [name, color, id]
    );

    return res.json(result.rows[0]); // always array
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}

// Function to delete a category
export async function deletePlanCategory(req, res) {
  try {
    const { id } = req.query;
    const result = await pool.query(
      "DELETE FROM plan_categories WHERE id = $1",
      [id]
    );

    return res.json("Deleted successfully");
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}