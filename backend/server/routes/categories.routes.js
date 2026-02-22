import express from "express";
import pool from "../../shared/databases/db.js";
import { validateCategory } from "../middleware/validateCategory.js";
import { requireAuth } from "../middleware/checkAuth.js";
// import { message } from "statuses";
// import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import { fromBody, toUser } from "../models/users.model.js";
// import { validateSignup } from "../middleware/validateSignup.js";
// import { requireAuth } from "../middleware/checkAuth.js";
// import isValidCloudinaryImage from "../middleware/validateAvatar.js";
// import { message } from "statuses";


const CategoriesRoutes = express.Router();

CategoriesRoutes.post("/", requireAuth,validateCategory, async (req, res) => {
  try {
    const { name, color } = req.validatedCategory;
    const user_id= req.user?.userId;
 

    
    const created = await pool.query(
      `INSERT INTO categories (name, user_id, color)
       VALUES ($1,$2,$3)
       RETURNING id, name, user_id , color`,
      [name, user_id, color]
    );

  

    return res.status(201).json(created);
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);
    return res.status(500).json({ ok: false, message: error.message });
  }
});


CategoriesRoutes.get("/",requireAuth, async (req, res) => {
  try {
    const user_id  = req.user?.userId;
    const result = await pool.query(
      "SELECT id, name, color FROM categories WHERE user_id = $1",
      [user_id]
    );

    return res.json(result.rows); // always array
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
});

//update  a categorey
CategoriesRoutes.patch("/:id",requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const {name, color}= req.body ; 
    const result = await pool.query(
      "  UPDATE categories SET name = $1, color = $2 WHERE id = $3 RETURNING name, color ",
      [name , color ,id]
    );

    return res.json(result.rows[0]); // always array
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
});

// delete a category 
CategoriesRoutes.delete("/:id",requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user?.userId;

    // const {name, color}= req.body ; 
    const result = await pool.query(
      "  DELETE FROM  categories WHERE id = $1",
      [id]
    );

    return res.json("Deleted suceefule"); // always array
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: "Server error" });
  }
});


export default CategoriesRoutes ; 



