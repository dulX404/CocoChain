// routes/refund.js
import express from "express";
import {
  submitRefund,
  getAllRefunds,
  updateRefund,
  deleteRefund,
} from "../controllers/refundController.js";
import { mockAuthMiddleware } from "../middleware/MockAuth.js";
import { uploadPaymentSlips } from "../utils/cloudinary.js";

const router = express.Router();

// Submit refund -> POST /refund/submit
router.post("/submit", mockAuthMiddleware, uploadPaymentSlips.array("evidences", 10), submitRefund);

// Get refunds -> GET /refund or /refund/all (based on role)
router.get("/", mockAuthMiddleware, getAllRefunds);

// Update refund -> PUT /refund/:id (admin)
router.put("/:id", mockAuthMiddleware, updateRefund);

// Delete refund -> DELETE /refund/:id (admin)
router.delete("/:id", mockAuthMiddleware, deleteRefund);

export default router;
