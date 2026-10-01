import express from "express";
import { completeGymSetup } from "../controllers/gymController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/setup", protect, completeGymSetup);

export default router;