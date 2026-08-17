import express from "express";
import multer from "multer";
import { validateSignup } from "../middleware/validateSignup.js";
import { validateSignin } from "../middleware/validateSignin.js";
import { requireAuth } from "../middleware/checkAuth.js";
import {

  getProfile,
  updateProfile,
  updatePassword,
  deleteUser,
  updateUserData,
  updateSettings,
} from "../controllers/users.controller.js";

import {
    signUp,
  signIn,
  signInWithFirebase,
  logout,
} from "../controllers/auth.controller.js"
import { uploadAvatar } from "../controllers/uploads.controller.js";
import { limiters } from "../middleware/rateLimits.js";

const UsersRoutes = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

UsersRoutes.post("/signup",limiters.loginLimiter, validateSignup, signUp);
UsersRoutes.post("/signin",limiters.loginLimiter,  validateSignin, signIn);
UsersRoutes.post("/signin/firebase", signInWithFirebase);
UsersRoutes.get("/profile", requireAuth, getProfile);
UsersRoutes.patch("/profile", requireAuth, updateProfile);
UsersRoutes.put("/profile/avatar", requireAuth, upload.single("image"), uploadAvatar);
UsersRoutes.patch("/password", requireAuth, updatePassword);
UsersRoutes.post("/logout",limiters.loginLimiter, logout);
UsersRoutes.delete("/:username", requireAuth, deleteUser);
UsersRoutes.put("/data", requireAuth, updateUserData);
UsersRoutes.patch("/settings", requireAuth, updateSettings);

export default UsersRoutes;
