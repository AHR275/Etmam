import pool from "../../shared/databases/db.js";

export async function createCategory(req, res) {
  try {
    const { name, color } = req.validatedCategory;
    const user_id = req.user?.userId;

    const created = await pool.query(
      `INSERT INTO categories (name, user_id, color)
       VALUES ($1,$2,$3)
       RETURNING id, name, user_id, color`,
      [name, user_id, color]
    );

    return res.status(201).json(created);
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);
    return res.status(500).json({ ok: false, message: error.message });
  }
}

export async function getCategories(req, res) {
  try {
    const user_id = req.user?.userId;
    const result = await pool.query(
      "SELECT id, name, color FROM categories WHERE user_id = $1",
      [user_id]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}

export async function updateCategory(req, res) {
  try {
    const { id } = req.query;
    const { name, color } = req.body;
    const result = await pool.query(
      "UPDATE categories SET name = $1, color = $2 WHERE id = $3 RETURNING name, color",
      [name, color, id]
    );

    return res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}

export async function deleteCategory(req, res) {
  try {
    const { id } = req.query;

    await pool.query("DELETE FROM categories WHERE id = $1", [id]);

    return res.json("Deleted suceefule");
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
}
