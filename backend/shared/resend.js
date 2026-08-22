import { Resend } from "resend";
import ENV from "./config.js";
import pool from "./databases/db.js";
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

async function validEmail(email) {

  const result = await pool.query(`
      select
       is_verified as verified ,
       is_enabled as enabled 
      from contacts 
      where contact_value=$1
      AND  contact_type='email';  
    `,
    [email]
  )
  const data = result.rows[0];
  if (!data) {
      return false;
  }

  return data.verified && data.enabled;
}

export default async function sendEmail({from='Etmam <no-reply@etmam.app>', to ,subject , html}) {

    if (!(await validEmail(to))) {
        return;
    }
    const resend = new Resend(ENV.RESEND_API_KEY);
    
    
    const res = await resend.emails.send({
      from,
      to,
      subject,
      html
    });

    return res; 
}
