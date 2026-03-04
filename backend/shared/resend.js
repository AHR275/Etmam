import { Resend } from "resend";
import ENV from "./config.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";


// if (!process.env.RESEND_API_KEY) {
//   const __filename = fileURLToPath(import.meta.url);
//   const __dirname = path.dirname(__filename);

//   // Load .env from project root (adjust if needed)
//   dotenv.config({
//     path: path.resolve(__dirname, "../process.env"),
//   });

//   if(!process.env.RESEND_API_KEY){

//     throw new Error("RESEND_API_KEY is not set");
//   }
  
// }

export default async function sendEmail({from='Etmam <no-reply@etmam.app>', to ,subject , html}) {
    console.log(ENV.RESEND_API_KEY);
    console.log(ENV.VITE_API_URL)
    console.log(ENV.DATABASE_URL)
    const resend = new Resend(ENV.RESEND_API_KEY);
    
    
    const res = await resend.emails.send({
      from,
      to,
      subject,
      html
    });

    return res; 
}
