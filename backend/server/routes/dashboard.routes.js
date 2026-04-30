import express from "express";

import { requireAuth } from "../middleware/checkAuth.js";
import { getDashboardBootstrap } from "../controllers/dashboard.controller.js";

const DashboardRoutes = express.Router();

DashboardRoutes.get("/bootstrap", requireAuth, getDashboardBootstrap);

export default DashboardRoutes;