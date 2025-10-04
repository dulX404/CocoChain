import { Router } from "express";
import {
  getAllStorages,
  getStorageById,
  createStorage,
  updateAvailability,
  deleteStorage,
} from "../controllers/storageController.js";
import { check } from "express-validator";
import validateRequest from "../middleware/validateRequest.js";
import { generateStorageReport } from "../controllers/reportController.js";

const router = Router();

// GET /api/storage?search=...
router.get("/", getAllStorages);

// GET /api/storage/:id
router.get("/:id", getStorageById);

// POST /api/storage
router.post(
  "/",
  [
    check("storageLocId").notEmpty().withMessage("storageLocId required"),
    check("storageLocation").notEmpty().withMessage("storageLocation required"),
    check("space").isNumeric().withMessage("space must be a number"),
    check("availability")
      .optional()
      .isIn(["Available", "Occupied"])
      .withMessage("Invalid availability"),
  ],
  validateRequest,
  createStorage
);

// PATCH only availability
router.patch(
  "/:id/availability",
  [
    check("availability")
      .isIn(["Available", "Occupied"])
      .withMessage("availability must be Available or Occupied"),
  ],
  validateRequest,
  updateAvailability
);

// DELETE /api/storage/:id
router.delete("/:id", deleteStorage);

// GET /api/storage/report (PDF)
router.get("/report/pdf", generateStorageReport);

export default router;
