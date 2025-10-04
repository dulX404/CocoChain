import express from "express";
import { StaffModel } from "../models/Staff.js";

const router = express.Router();

// Get staff by staffId
router.get("/:staffId", async (req, res) => {
  try {
    const { staffId } = req.params;
    const staff = await StaffModel.findOne({ staffId });
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    // Return name and role
    res.json({ name: staff.name, role: staff.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});



export default router;
