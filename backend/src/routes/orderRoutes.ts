// routes/orderRoutes.ts
import { Router } from "express";
import {
    createPrePaymentOrder,
    approvePayment,
    getOrderDetails,
    getFarmerOrders,
    generateOrderBill,
    // createAndApproveOrder,
} from "../controllers/OrderController.js";
import { protect } from "../middleware/authMiddleware.js"; // your JWT middleware

const router = Router();

// PDF generation route
router.get("/bill/:orderId", protect, generateOrderBill);

// Create order before payment
router.post("/create-prepayment", protect, createPrePaymentOrder);

// Approve payment + assign driver + create delivery
router.post("/approve-payment", protect, approvePayment);

// Get all orders for the authenticated buyer
router.get("/myorders", protect, getOrderDetails);

// Get all orders for the authenticated farmer
router.get("/farmer-orders", protect, getFarmerOrders);

// Combined create + approve route (optional)
// router.post("/create-and-approve", protect, createAndApproveOrder);

export default router;
