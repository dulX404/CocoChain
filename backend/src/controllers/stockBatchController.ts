// src/controllers/stockBatchController.ts
import type { Request, Response } from "express";
import mongoose from "mongoose";
import StockBatch from "../models/stockBatch.js";
import Storage from "../models/Storage.js";
import type { IStockBatch } from "../models/stockBatch.js";
import type { IStorage } from "../models/Storage.js";

/** Helper: determine storage bucket based on quantity */
function determineSpaceBucket(quantity: number): number | null {
  if (quantity <= 100) return 100;
  if (quantity <= 1000) return 1000;
  if (quantity <= 10000) return 10000;
  if (quantity <= 100000) return 100000;
  return null;
}

/** GET available storages based on quantity */
export async function getAvailableStorages(req: Request, res: Response) {
  try {
    const quantity = parseInt(req.query.quantity as string, 10);
    if (isNaN(quantity) || quantity < 0)
      return res
        .status(400)
        .json({ message: "quantity query param required and must be >= 0" });

    const bucket = determineSpaceBucket(quantity);
    if (!bucket)
      return res.json({ storages: [], message: "No suitable storage bucket" });

    const storages = await Storage.find({
      space: bucket,
      availability: "Available",
    })
      .select("storageLocId storageLocation space availability")
      .lean<IStorage[]>();

    return res.json({ storages });
  } catch (err: any) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}

/** POST create stock batch */
export async function createStockBatch(req: Request, res: Response) {
  try {
    const {
      stockID,
      supplier,
      buyer,
      purchaseDate,
      deliveryDate,
      deliveryAddress,
      storageLocation,
      quantity,
      otherInfo,
    } = req.body;

    if (!supplier || !buyer || !purchaseDate || quantity === undefined || !deliveryAddress) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0)
      return res.status(400).json({ message: "quantity must be >=0" });

    // Generate stockID if not provided
    let finalStockID = stockID;
    if (finalStockID) {
      const exists = await StockBatch.findOne({ stockID: finalStockID });
      if (exists)
        return res.status(409).json({ message: "stockID already exists" });
    } else {
      finalStockID = await StockBatch.generateStockID();
    }

    let storageRef: IStorage["_id"] | undefined;
    if (storageLocation) {
      if (!mongoose.Types.ObjectId.isValid(storageLocation))
        return res.status(400).json({ message: "Invalid storageLocation" });
      const s = await Storage.findById(storageLocation);
      if (!s)
        return res.status(400).json({ message: "storageLocation not found" });
      storageRef = s._id as mongoose.Types.ObjectId;
    }

    const doc = new StockBatch({
      stockID: finalStockID,
      supplier,
      buyer,
      purchaseDate: new Date(purchaseDate),
      deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
      deliveryAddress,
      storageLocation: storageRef,
      quantity: qty,
      otherInfo,
    });

    await doc.save();

    // ✅ Update storage availability if allocated
    if (storageRef) {
      await Storage.findByIdAndUpdate(storageRef, { availability: "Occupied" });
    }

    const populated = await StockBatch.findById(doc._id)
      .populate("storageLocation")
      .lean<IStockBatch>();
    return res.status(201).json(populated);
  } catch (err: any) {
    console.error(err);
    if (err.code === 11000)
      return res
        .status(409)
        .json({ message: "Duplicate key", detail: err.keyValue });
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}

/** GET all stock batches */
export async function getAllStockBatches(req: Request, res: Response) {
  try {
    const list = await StockBatch.find()
      .populate("storageLocation")
      .sort({ createdAt: -1 })
      .lean<IStockBatch[]>();
    return res.json({ stockBatches: list });
  } catch (err: any) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}

/** GET stock batch by _id or stockID */
export async function getStockBatchById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "id is required" }); // ✅ guard

    let doc: IStockBatch | null = null;

    if (id.startsWith("STK-")) {
      doc = await StockBatch.findOne({ stockID: id })
        .populate("storageLocation")
        .lean<IStockBatch>();
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      doc = await StockBatch.findById(id)
        .populate("storageLocation")
        .lean<IStockBatch>();
    } else {
      return res.status(400).json({ message: "Invalid id format" });
    }

    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(doc);
  } catch (err: any) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}

/** PUT update stock batch */
export async function updateStockBatch(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "id is required" }); // ✅ guard

    const updates = req.body;
    const existingBatch = await StockBatch.findById(id);

    if (!existingBatch) return res.status(404).json({ message: "Not found" });

    // Check stockID uniqueness
    if (updates.stockID) {
      const exists = await StockBatch.findOne({
        stockID: updates.stockID,
        _id: { $ne: id },
      });
      if (exists)
        return res.status(409).json({ message: "stockID already in use" });
    }

    // Handle storage updates
    const oldStorageId = existingBatch.storageLocation?.toString();
    let newStorageId: string | undefined;

    if (updates.storageLocation) {
      if (!mongoose.Types.ObjectId.isValid(updates.storageLocation))
        return res.status(400).json({ message: "Invalid storageLocation" });
      const s = await Storage.findById(updates.storageLocation);
      if (!s)
        return res.status(400).json({ message: "storageLocation not found" });
      newStorageId = (s._id as mongoose.Types.ObjectId).toString(); // ✅ cast
    }

    // Update storage availability if storage changed
    if (oldStorageId && oldStorageId !== newStorageId) {
      await Storage.findByIdAndUpdate(oldStorageId, { availability: "Available" });
    }
    if (newStorageId) {
      await Storage.findByIdAndUpdate(newStorageId, { availability: "Occupied" });
    }

    if (updates.purchaseDate) updates.purchaseDate = new Date(updates.purchaseDate);
    if (updates.deliveryDate) updates.deliveryDate = new Date(updates.deliveryDate);

    // Auto-remove storage when status is delivered
    if (updates.status === "delivered") {
      if (existingBatch.storageLocation) {
        await Storage.findByIdAndUpdate(existingBatch.storageLocation, { availability: "Available" });
      }
      updates.storageLocation = null;
    }

    const updated = await StockBatch.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("storageLocation");

    return res.json(updated);
  } catch (err: any) {
    console.error(err);
    if (err.code === 11000)
      return res
        .status(409)
        .json({ message: "Duplicate key", detail: err.keyValue });
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}

/** DELETE stock batch */
export async function deleteStockBatch(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "id is required" }); // ✅ guard

    const del = await StockBatch.findByIdAndDelete(id);
    if (!del) return res.status(404).json({ message: "Not found" });

    // Free storage if allocated
    if (del.storageLocation) {
      await Storage.findByIdAndUpdate(del.storageLocation, {
        availability: "Available",
      });
    }

    return res.json({ message: "Deleted", id: del._id });
  } catch (err: any) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
}
