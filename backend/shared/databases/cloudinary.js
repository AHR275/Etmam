import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
// import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
// import cloudinary from "cloudinary";
import ENV from "../config.js";
import multer from "multer";

export const upload = multer({ dest: "uploads/" });


// import { fileURLToPath } from "url";

// const Pool = POOL.Pool; 


// console.log(ENV.CLOUDINARY_CLOUD_NAME);
cloudinary.config({
  cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
  api_key: ENV.CLOUDINARY_API_KEY, 
  api_secret: ENV.CLOUDINARY_API_SECRET,
});


export default cloudinary;
