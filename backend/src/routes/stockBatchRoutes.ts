// backend/routes/stockBatchRoutes.js
import express from "express";
import {
  createStockBatch,
  getAllStockBatches,
  getStockBatchById,
  updateStockBatch,
  deleteStockBatch,
  getAvailableStorages
} from "../controllers/stockBatchController.js";

const router = express.Router();

// Fetch available storages for a quantity (dropdown source)
router.get("/available-storages", getAvailableStorages);

// CRUD
router.get("/", getAllStockBatches);
router.post("/", createStockBatch);
router.get("/:id", getStockBatchById);
router.put("/:id", updateStockBatch);
router.delete("/:id", deleteStockBatch);

export default router;
