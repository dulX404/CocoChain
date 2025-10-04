import { Router } from "express";
import { getSummary } from "../controllers/summaryController.js";

const router = Router();

// GET summary
router.get("/", getSummary);

export default router;
