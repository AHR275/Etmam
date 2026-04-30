import pool from "../../shared/databases/db.js";

export async function createCategoryForUser({ userId, name, color }) {
  const result = await pool.query(
    `
    INSERT INTO categories (name, user_id, color)
    VALUES ($1, $2, $3)
    RETURNING id, name, user_id, color
    `,
    [name, userId, color]
  );

  return result.rows[0];
}

export async function getCategoriesByUser(userId) {
  const result = await pool.query(
    `
    SELECT id, name, color
    FROM categories
    WHERE user_id = $1
    ORDER BY created_at ASC
    `,
    [userId]
  );

  return result.rows;
}

export async function updateCategoryForUser({ userId, categoryId, name, color }) {
  const result = await pool.query(
    `
    UPDATE categories
    SET
      name = $1,
      color = $2
    WHERE id = $3
      AND user_id = $4
    RETURNING id, name, user_id, color
    `,
    [name, color, categoryId, userId]
  );

  return result.rows[0] ?? null;
}

export async function deleteCategoryForUser({ userId, categoryId }) {
  const result = await pool.query(
    `
    DELETE FROM categories
    WHERE id = $1
      AND user_id = $2
    RETURNING id, name, user_id, color
    `,
    [categoryId, userId]
  );

  return result.rows[0] ?? null;
}