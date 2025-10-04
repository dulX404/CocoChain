import type { Request, Response } from "express";
import Storage from "../models/Storage.js";

/**
 * GET /api/storage
 * Optional query param: search (searches storageLocId, storageLocation, availability, space)
 */
export const getAllStorages = async (req: Request, res: Response) => {
  try {
    const search = (req.query.search as string) || "";
    const query: any = {};

    if (search) {
      const regex = new RegExp(search, "i");
      const or: any[] = [
        { storageLocId: regex },
        { storageLocation: regex },
        { availability: regex },
      ];
      const maybeNumber = Number(search);
      if (!Number.isNaN(maybeNumber)) or.push({ space: maybeNumber });
      query.$or = or;
    }

    const list = await Storage.find(query).sort({ storageLocId: 1 });
    return res.json(list);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getStorageById = async (req: Request, res: Response) => {
  try {
    const item = await Storage.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    return res.json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const createStorage = async (req: Request, res: Response) => {
  try {
    const { storageLocId, storageLocation, space, availability } = req.body;

    // basic server-side check (express-validator also runs)
    if (!storageLocId || !storageLocation || typeof space !== "number") {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // check duplicate storageLocId
    const exists = await Storage.findOne({ storageLocId });
    if (exists) {
      return res.status(409).json({ message: "storageLocId already exists" });
    }

    const newStorage = new Storage({
      storageLocId,
      storageLocation,
      space,
      availability: availability || "Available",
    });

    const saved = await newStorage.save();
    return res.status(201).json(saved);
  } catch (err: any) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(409).json({ message: "Duplicate key error" });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * PATCH /api/storage/:id/availability
 * Body: { availability: "Available" | "Occupied" }
 * Only updates the availability field (as you requested).
 */
export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const { availability } = req.body;
    if (!["Available", "Occupied"].includes(availability)) {
      return res.status(400).json({ message: "Invalid availability" });
    }

    const updated = await Storage.findByIdAndUpdate(
      req.params.id,
      { availability },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Not found" });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteStorage = async (req: Request, res: Response) => {
  try {
    const deleted = await Storage.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    return res.json({ message: "Deleted", id: req.params.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
