import express from "express";
import {
  createPaymentIntent,
  uploadSlip,
  getPayments,
  updatePaymentDetails,
  deletePayment,
  getPaymentsByOrderId,
} from "../controllers/paymentController.js";
import { uploadPaymentSlips } from "../utils/cloudinary.js";

const router = express.Router();

router.post("/create-payment-intent", createPaymentIntent);
router.post("/upload-slip", uploadPaymentSlips.single("slip"), uploadSlip);
router.get("/", getPayments);
router.get("/order/:orderId", getPaymentsByOrderId); // ✅ new route
router.put("/:id", updatePaymentDetails);
router.delete("/:id", deletePayment);

export default router;
