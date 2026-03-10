import admin from "firebase-admin";
import fs from "fs";
import ENV from "../../shared/config.js";

const serviceAccount = JSON.parse(ENV.FIREBASE_SERVICE_ACCOUNT);

serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}
const firebase = admin ; 

export default firebase;