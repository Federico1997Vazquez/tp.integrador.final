import { Router } from "express";
import {
  register,
  verifyEmail,
  login,
  getProfile,
} from "../controllers/authController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.get("/verify-email", verifyEmail);
router.post("/verify-email", verifyEmail);
router.post("/login", login);
router.get("/me", requireAuth, getProfile);

export default router;