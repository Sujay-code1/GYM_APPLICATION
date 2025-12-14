// /routes/authRoutes.js
import express from "express";
import cookieParser from "cookie-parser";
import { register, login, refresh, logout, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// cookie parser middleware (router-level for clarity)
router.use(cookieParser());

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh); // client may send cookie or body { refreshToken }
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;
