import pg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import ENV from "../config.js";
const { Pool } = pg;

// if (!process.env.DATABASE_URL) {
//   const __filename = fileURLToPath(import.meta.url);
//   const __dirname = path.dirname(__filename);

//   // Load .env from project root (adjust if needed)
//   dotenv.config({
//     path: path.resolve(__dirname, "../../process.env"),
//   });

//   if(!process.env.DATABASE_URL){

//     throw new Error("DATABASE_URL is not set");
//   }
  
// }

const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl:
    ENV.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});

export default pool;
