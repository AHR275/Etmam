import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";



const ENV = process.env;
if(!ENV.VITE_API_URL)ENV.VITE_API_URL="http://localhost:5122"
export default ENV;
