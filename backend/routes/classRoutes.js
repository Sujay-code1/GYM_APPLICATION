import express from "express";
import { protect } from "../middleware/auth.js";
import {
	createClass,
	listClasses,
	getClass,
	updateClass,
	deleteClass,
} from "../controllers/classController.js";

const router = express.Router();

router.get("/", listClasses);
router.post("/", protect, createClass);
router.get("/:id", getClass);
router.put("/:id", protect, updateClass);
router.delete("/:id", protect, deleteClass);

export default router;


