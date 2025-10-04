// src/routes/staff.js
import { Router } from "express";
import { createStaff, listStaff, getStaffById, updateStaff, deleteStaff } from "../controllers/staffController.js";
import { createStaffValidation, updateStaffValidation, validate } from "../middleware/validate.js";

const router = Router();

router.post("/", createStaffValidation, validate, createStaff);
router.get("/", listStaff);
router.get("/:id", getStaffById);
router.put("/:id", updateStaffValidation, validate, updateStaff);
router.delete("/:id", deleteStaff);

export default router;
