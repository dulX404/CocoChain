// controllers/vehicleController.ts
import type { Request, Response } from "express";
import mongoose from "mongoose";
import Vehicle from "../models/Vehicle.js";

// CREATE
export const createVehicle = async (req: Request, res: Response) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(400).json({ message: "Error", error });
  }
};

// READ ALL
export const getVehicles = async (_req: Request, res: Response) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (error) {
    res.status(400).json({ message: "Error", error });
  }
};

// READ ONE
export const getVehicleById = async (req: Request, res: Response) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.json(vehicle);
  } catch (error) {
    res.status(400).json({ message: "Error", error });
  }
};

// UPDATE
export const updateVehicle = async (req: Request, res: Response) => {
  try {
    const payload = { ...req.body };

    // Convert currentDriver to ObjectId if it exists
    if (payload.currentDriver) {
      payload.currentDriver = new mongoose.Types.ObjectId(payload.currentDriver);
    }

    const updated = await Vehicle.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!updated) return res.status(404).json({ message: "Vehicle not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Error", error });
  }
};

// DELETE
export const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Vehicle not found" });
    res.json({ message: "Vehicle deleted successfully", deleted });
  } catch (error) {
    res.status(400).json({ message: "Error", error });
  }
};
