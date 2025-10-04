import express from "express";
import {
  createPayroll,
  getPayrolls,
  getPayrollById,
  updatePayroll,
  deletePayroll,
  getLatestPayrollByStaff,
} from "../controllers/payrollController.js";

const router = express.Router();

// Routes
router.post("/", createPayroll);
router.get("/", getPayrolls);
router.get("/:id", getPayrollById);
router.put("/:id", updatePayroll);
router.delete("/:id", deletePayroll);
router.get("/employee/latest/:staffId", getLatestPayrollByStaff);

export default router;
