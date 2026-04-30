import {
  createCategoryForUser,
  getCategoriesByUser,
  updateCategoryForUser,
  deleteCategoryForUser,
} from "../services/categories.service.js";

export async function createCategory(req, res) {
  try {
    const userId = req.user?.userId;
    const { name, color } = req.validatedCategory;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    const category = await createCategoryForUser({
      userId,
      name,
      color,
    });

    return res.status(201).json(category);
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);

    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
}

export async function getCategories(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    const categories = await getCategoriesByUser(userId);

    return res.json(categories);
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: "Server error",
    });
  }
}

export async function updateCategory(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.query;
    const { name, color } = req.body;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!id) {
      return res.status(400).json({
        ok: false,
        error: "Category id is required",
      });
    }

    const category = await updateCategoryForUser({
      userId,
      categoryId: id,
      name,
      color,
    });

    if (!category) {
      return res.status(404).json({
        ok: false,
        error: "Category not found",
      });
    }

    return res.json(category);
  } catch (error) {
    console.error("UPDATE CATEGORY ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: "Server error",
    });
  }
}

export async function deleteCategory(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.query;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!id) {
      return res.status(400).json({
        ok: false,
        error: "Category id is required",
      });
    }

    const category = await deleteCategoryForUser({
      userId,
      categoryId: id,
    });

    if (!category) {
      return res.status(404).json({
        ok: false,
        error: "Category not found",
      });
    }

    return res.json({
      ok: true,
      category,
    });
  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: "Server error",
    });
  }
}