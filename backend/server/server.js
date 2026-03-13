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

import { requireAuth } from "./middleware/checkAuth.js";
import { fileURLToPath } from "url";

import cloudinary from "../shared/databases/cloudinary.js";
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

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  })
);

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

// console.log( "vite app url  : ", ENV.VITE_API_URL);
// console.log( "env database url : ", ENV.DATABASE_URL);



// check if user is already signed in 
// app.post("/profile", requireAuth, async (req, res) => {
//   console.log("whaaaaat ")
//   const userId = req.user.userId;
//   const user = await pool.query(
//     "SELECT id, username, email FROM users WHERE id = $1",
//     [userId]
//   );

//   return res.json(user.rows[0]);
// });
// app.get("/health", async (req, res) => {
//   try {
//     await pool.query("SELECT 1");
//     res.json({ ok: true, db: "connected" });
//   } catch (err) {
//     res.status(500).json({ ok: false, db: "not connected", error: err.message });
//   }
// }); 


const PORT =ENV.PORT ||5122; 
// console.log(PORT)
app.listen(PORT,()=>{
    console.log("the server is running on port 5122 ........")
})