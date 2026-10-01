// /routes/authRoutes.js
import express from "express";
import cookieParser from "cookie-parser";
import {
	forgotPassword,
	login,
	logout,
	me,
	refresh,
	register,
	resendVerification,
	resetPassword,
	verifyAccount,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// cookie parser middleware (router-level for clarity)
router.use(cookieParser());

router.post("/register", register);
router.post("/verify-account", verifyAccount);
router.post("/verification/resend", resendVerification);
router.post("/login", login);
router.post("/password/forgot", forgotPassword);
router.post("/password/reset", resetPassword);
router.post("/refresh", refresh); // client may send cookie or body { refreshToken }
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;
