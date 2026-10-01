import express from "express";
import { protect } from "../middleware/auth.js";
import { createPayment, listPayments, getPayment, updatePayment, deletePayment } from "../controllers/paymentController.js";

const router = express.Router();

router.get("/", listPayments);
router.post("/", protect, createPayment);
router.get("/:id", getPayment);
router.put("/:id", protect, updatePayment);
router.delete("/:id", protect, deletePayment);

export default router;
