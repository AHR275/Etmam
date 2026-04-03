import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  getDailyEvaluation,
  getCategoryEvaluation,
} from "../controllers/evaluations.controller.js";

const EvaluationRoutes = express.Router();

EvaluationRoutes.get("/daily", requireAuth, getDailyEvaluation);
EvaluationRoutes.get("/category", requireAuth, getCategoryEvaluation);

export default EvaluationRoutes;
