import express from "express";
import { protect } from "../middleware/auth.js";
import { createMember, listMembers, getMember, updateMember, deleteMember } from "../controllers/memberController.js";

const router = express.Router();

router.get("/", listMembers);
router.post("/", protect, createMember);
router.get("/:id", getMember);
router.put("/:id", protect, updateMember);
router.delete("/:id", protect, deleteMember);

export default router;
