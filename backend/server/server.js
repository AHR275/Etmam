// const  express =  require("express")
// const cors= require("cors");
// const pool = require("./db")
import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
// import pool from "./db.js";

// routes
import TasksRoutes from "./routes/tasks.routes.js";
import UsersRoutes from "./routes/users.routes.js";
import CategoriesRoutes from "./routes/categories.routes.js";
import EvaluationRoutes from "./routes/evaluations.routes.js";
import CompletionsRoutes from "./routes/completions.routes.js";
import SubTasksRoutes from "./routes/subTasks.routes.js"; 
import verificationsRoutes from "./routes/verfications.routes.js";
import MutemRoutes from "./routes/mutem.routes.js";
import UplaodsRoutes from "./routes/uploads.routes.js";
import PlansRoutes from "./routes/plans.routes.js"

import { requireAuth } from "./middleware/checkAuth.js";
import { fileURLToPath } from "url";

import helmet from "helmet";
import rateLimit from "express-rate-limit";
import ENV from "../shared/config.js";

// import pool from "./databases/db.js";

// import pool from "./db.js";

const app = express();

app.use(cookieParser());
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  })
);

const oneMinuteLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // max 10 requests per IP per minute
  message: {
    ok: false,
    error: "Too many requests, please try again after 1 minute.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limit for 100 requests per 15 minutes
const fifteenMinuteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per IP per 15 minutes
  message: {
    ok: false,
    error: "Too many requests, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply the 1 minute limiter globally (or you can apply it to specific routes)
app.use(oneMinuteLimiter);

// Apply the 15 minute limiter globally (or you can apply it to specific routes)
app.use(fifteenMinuteLimiter);

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
        
            
  "https://taskmanagementui-client.onrender.com",
  "https://etmam.app",
  "https://www.etmam.app",  
  "https://etmamdev-client.onrender.com",
];

const corsOptions = {
  origin: (origin, cb) => {
    // allow non-browser tools (postman/curl) that have no origin
    if (!origin) return cb(null, true);

    if (allowedOrigins.includes(origin)) {
      return cb(null, true); // ✅ allow
    }

    console.warn("Blocked by CORS:", origin);
    return cb(null, false); // ❌ block
  },  
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  optionsSuccessStatus: 204,
};
app.set("trust proxy", 1);

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());
  
app.use("/tasks", TasksRoutes);
app.use("/sub_tasks", SubTasksRoutes);
app.use("/users", UsersRoutes);
app.use("/categories", CategoriesRoutes);
app.use("/evaluations", EvaluationRoutes);
app.use("/completions", CompletionsRoutes);
app.use("/verifications", verificationsRoutes);
app.use("/mutem", MutemRoutes);
app.use("/uploads", UplaodsRoutes);
app.use("/plans", PlansRoutes);

console.log("R2_ENDPOINT:", ENV.R2_ENDPOINT);
console.log("R2_ACCESS_KEY_ID exists:", !!ENV.R2_ACCESS_KEY);
console.log("R2_SECRET_ACCESS_KEY exists:", !!ENV.R2_SECRET_KEY);
console.log("R2_publick key exists:", !!ENV.R2_PUBLIC_URL);
console.log("R2_BUCKET:", ENV.R2_BUCKET_AVATARS);
 
  
const PORT =ENV.PORT ||5122; 
// console.log(PORT)
app.listen(PORT,()=>{
    console.log("the server is running on port 5122 ........")
})
