import express from "express";
import { protect } from "../middleware/auth.js";
import { createTrainer, listTrainers, getTrainer, updateTrainer, deleteTrainer } from "../controllers/trainerController.js";

const router = express.Router();

router.get("/", listTrainers);
router.post("/", protect, createTrainer);
router.get("/:id", getTrainer);
router.put("/:id", protect, updateTrainer);
router.delete("/:id", protect, deleteTrainer);

export default router;
