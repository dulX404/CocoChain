// refundRoute.ts
import express from "express";
import { submitRefund } from "../controllers/refundController.js";
import { protect } from "../middleware/authMiddleware.js"; // ✅ use real auth middleware
import { uploadPaymentSlips } from "../utils/cloudinary.js";

const router = express.Router();

// ✅ Only authenticated buyers can submit refunds
router.post(
  "/submit",
  protect, // <-- replaces mockAuth
  uploadPaymentSlips.array("evidences", 10),
  submitRefund
);

export default router;
