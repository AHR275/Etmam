import express from "express";
import { validateCategory } from "../middleware/validateCategory.js";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from "../controllers/categories.controller.js";

const CategoriesRoutes = express.Router();

CategoriesRoutes.post("/", requireAuth, validateCategory, createCategory);
CategoriesRoutes.get("/", requireAuth, getCategories);
CategoriesRoutes.patch("/", requireAuth, updateCategory);
CategoriesRoutes.delete("/", requireAuth, deleteCategory);

export default CategoriesRoutes;
