import pg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import ENV from "../config.js";
const { Pool } = pg;



const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl:
    ENV.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});

export default pool;
