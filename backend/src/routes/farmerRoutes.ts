import express from "express";
import { getFarmerAnalytics } from "../controllers/farmerAnalyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Analytics route
router.get("/analytics", getFarmerAnalytics);

export default router;