import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";


if (!process.env.RESEND_API_KEY) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  // Load .env from project root (adjust if needed)
  dotenv.config({
    path: path.resolve(__dirname, "../process.env"),
  });

  if(!process.env.RESEND_API_KEY){

    throw new Error("RESEND_API_KEY is not set");
  }
  
}
const ENV = process.env;
if(!ENV.VITE_API_URL)ENV.VITE_API_URL="http://localhost:5122"
export default ENV;
