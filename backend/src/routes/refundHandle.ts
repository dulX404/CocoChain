import express from "express";
import { getAllRefunds, updateRefund, deleteRefund } from "../controllers/refundController.js";

const router = express.Router();

// Get all refunds
router.get("/refunds", getAllRefunds);

// Update refund (status, orderId, description, rejectReason)
router.patch("/refunds/:id", updateRefund);

// Delete refund
router.delete("/refunds/:id", deleteRefund);

export default router;
