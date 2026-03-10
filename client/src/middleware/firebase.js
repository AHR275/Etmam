import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { FIREBASE_CONFIG } from "./config.js";



const app = initializeApp(FIREBASE_CONFIG);

const firebase = getAuth(app);
 export default firebase;