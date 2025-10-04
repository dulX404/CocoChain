// refundRoute.ts
import express from "express";
import { submitRefund } from "../controllers/refundController.js";
import { mockAuth } from "../middleware/MockAuth.js";
import { uploadPaymentSlips } from "../utils/cloudinary.js";

const router = express.Router();

// Only buyers can submit refunds
router.post(
  "/submit",
  mockAuth, // <<< important!
  uploadPaymentSlips.array("evidences", 10),
  submitRefund
);

export default router;
