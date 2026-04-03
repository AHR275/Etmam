import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import { validateCategory } from "../middleware/validateCategory.js";
import {   
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan
} from "../controllers/plans/plans.controller.js";

import {   
  createPlanNote,
  updatePlanNote,
  deletePlanNote 
} from "../controllers/plans/planNotes.controller.js";

import { 
  createPlanCategory,
  updatePlanCategory,
  deletePlanCategory,
  getPlanCategories

} from "../controllers/plans/planCategories.controller.js";
import { 
  createPlanTask,
  getPlanTasks,
  updatePlanTask,
  deletePlanTask,

} from "../controllers/plans/planTasks.controller.js";

import { 
  createPlanSubTask,
  updatePlanSubTask,
  deletePlanSubTask,

} from "../controllers/plans/planSubTasks.controller.js";


import { applyPlanTasks } from "../controllers/plans/planApplies.controller.js";

const PlansRoutes = express.Router();

PlansRoutes.use(requireAuth);


// plans
PlansRoutes.post("/", createPlan);
PlansRoutes.get("/", getPlans);
PlansRoutes.get("/:planId", getPlanById);
PlansRoutes.patch("/:planId", updatePlan);
PlansRoutes.delete("/:planId", deletePlan);

// notes
PlansRoutes.post("/:planId/notes", createPlanNote);
PlansRoutes.patch("/:planId/notes/:noteId", updatePlanNote);
PlansRoutes.delete("/:planId/notes/:noteId", deletePlanNote);

// categories
PlansRoutes.get("/:planId/categories", getPlanCategories);
PlansRoutes.post("/:planId/categories", validateCategory, createPlanCategory);
PlansRoutes.patch("/:planId/categories/:categoryId", validateCategory, updatePlanCategory);
PlansRoutes.delete("/:planId/categories/:categoryId", deletePlanCategory);

// tasks
PlansRoutes.post("/:planId/tasks", createPlanTask);
PlansRoutes.get("/:planId/tasks", getPlanTasks);
PlansRoutes.patch("/:planId/tasks/:taskId", updatePlanTask);
PlansRoutes.delete("/:planId/tasks/:taskId", deletePlanTask);

// sub tasks
PlansRoutes.post("/:planId/tasks/:taskId/sub-tasks", createPlanSubTask);
PlansRoutes.patch("/:planId/tasks/:taskId/sub-tasks/:subTaskId", updatePlanSubTask);
PlansRoutes.delete("/:planId/tasks/:taskId/sub-tasks/:subTaskId", deletePlanSubTask);

// apply
PlansRoutes.post("/:planId/apply", applyPlanTasks);

export default PlansRoutes;