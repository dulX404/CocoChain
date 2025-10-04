import type{ Request, Response } from "express";
import StockBatch from "../models/stockBatch.js";
import Storage from "../models/Storage.js";
import mongoose from "mongoose";

/**
 * GET /api/summary
 * Returns a summary JSON for frontend tables
 */
export const getSummary = async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // ---------------- Stocks Summary ----------------
    const stocks = await StockBatch.find({
      $or: [
        { purchaseDate: { $gte: currentMonthStart, $lte: currentMonthEnd } },
        { deliveryDate: { $gte: currentMonthStart, $lte: currentMonthEnd } },
      ],
    })
      .populate("storageLocation")
      .lean();

    const deliveredStocks = stocks.filter((s) => s.status === "delivered");
    const pendingStocks = stocks.filter((s) => s.status === "pending");

    // ---------------- Storage Summary ----------------
    const allStorages = await Storage.find().lean();

    const storageSpaceBuckets = [100, 1000, 10000, 100000];

    // Available shelves summary
    const availableShelves = storageSpaceBuckets.map((space) => ({
      space,
      count: allStorages.filter((s) => s.space === space && s.availability === "Available").length,
    }));

    const totalAvailableSpace = allStorages
      .filter((s) => s.availability === "Available")
      .reduce((sum, s) => sum + s.space, 0);

    // Occupied shelves summary
    const occupiedShelves = storageSpaceBuckets.map((space) => ({
      space,
      count: allStorages.filter((s) => s.space === space && s.availability === "Occupied").length,
    }));

    const totalOccupiedSpace = allStorages
      .filter((s) => s.availability === "Occupied")
      .reduce((sum, s) => sum + s.space, 0);

    // ---------------- Build Response ----------------
    const summary = {
      stocks: {
        delivered: deliveredStocks,
        pending: pendingStocks,
      },
      storage: {
        available: {
          shelves: availableShelves,
          totalSpace: totalAvailableSpace,
        },
        occupied: {
          shelves: occupiedShelves,
          totalSpace: totalOccupiedSpace,
        },
      },
    };

    return res.json(summary);
  } catch (err) {
    console.error("Summary fetch error:", err);
    return res.status(500).json({ message: "Server error", error: err instanceof Error ? err.message : err });
  }
};
