import express from "express";
import { upload } from "../../shared/databases/cloudinary.js";
import { validateSignup } from "../middleware/validateSignup.js";
import { validateSignin } from "../middleware/validateSignin.js";
import { requireAuth } from "../middleware/checkAuth.js";
import {
  signUp,
  signIn,
  signInWithFirebase,
  getProfile,
  updateProfile,
  updateAvatar,
  updatePassword,
  logout,
  deleteUser,
  updateUserData,
  updateSettings,
} from "../controllers/users.controller.js";

const UsersRoutes = express.Router();

UsersRoutes.post("/signup", validateSignup, signUp);
UsersRoutes.post("/signin", validateSignin, signIn);
UsersRoutes.post("/signin/firebase", signInWithFirebase);
UsersRoutes.get("/profile", requireAuth, getProfile);
UsersRoutes.patch("/profile", requireAuth, updateProfile);
UsersRoutes.put("/profile/avatar", requireAuth, upload.single("image"), updateAvatar);
UsersRoutes.patch("/password", requireAuth, updatePassword);
UsersRoutes.post("/logout", logout);
UsersRoutes.delete("/:username", requireAuth, deleteUser);
UsersRoutes.put("/data", requireAuth, updateUserData);
UsersRoutes.patch("/settings", requireAuth, updateSettings);

export default UsersRoutes;
