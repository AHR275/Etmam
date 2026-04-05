// routes/mutem.js
import express from "express";
import { requireAuth } from "../middleware/checkAuth.js";
import { Mutem } from "../controllers/mutem.controller.js";

const MutemRoutes = express.Router();

MutemRoutes.post("/from-text",requireAuth,Mutem);

export default MutemRoutes;
