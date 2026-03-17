// routes/mutem.js
import express from "express";
import Groq from "groq-sdk";
import pool from "../../shared/databases/db.js"; // change path if needed
import { requireAuth } from "../middleware/checkAuth.js";
import { Mutem } from "../controllers/mutem.controller.js";

const MutemRoutes = express.Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

MutemRoutes.post("/from-text",requireAuth,Mutem);

export default MutemRoutes;
