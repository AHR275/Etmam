import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import pool from "../../shared/databases/db.js";
import { sendVerification, verifyEmail } from "../controllers/email.controller.js";
import EmailVerified from "../../templates/emailVerified.js";
import ENV from "../../shared/config.js";

const isProd = ENV.NODE_ENV === "production";

const verificationsRoutes = express.Router()

verificationsRoutes.get("/email/verified", EmailVerified);
verificationsRoutes.post("/email/send-verification", sendVerification);
verificationsRoutes.get("/email/verify", verifyEmail);


export default verificationsRoutes; 