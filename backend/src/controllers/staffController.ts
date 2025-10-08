// src/controllers/staffController.js
import type { Request, Response } from "express";
import { StaffModel } from "../models/Staff.js";

// POST /api/staff
export async function createStaff(req: Request, res: Response) {
  try {
    // check duplicate staffId early (makes nicer error response)
    const exists = await StaffModel.findOne({ staffId: req.body.staffId });
    if (exists) return res.status(409).json({ errors: { staffId: "staffId already exists" } });

    const staff = new StaffModel(req.body);
    await staff.save();
    res.status(201).json(staff);
  } catch (err: any) {
    console.error("Create staff error:", err?.message ?? err);
    // mongoose validation errors
    if (err?.name === "ValidationError") {
      const errors: Record<string, string> = {};
      Object.keys(err.errors || {}).forEach((key) => {
        errors[key] = err.errors[key].message;
      });
      return res.status(400).json({ errors });
    }
    // duplicate key error that slipped through
    if (err?.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "staffId";
      return res.status(409).json({ errors: { [field]: `${field} already exists` } });
    }
    res.status(500).json({ error: "Failed to create staff" });
  }
}

// GET /api/staff
// Supports:
// - search (searches staffId, name, address, role, notes, tasksAssigned) — phone/email are NOT searched
// - role, active filters
// - staffId, name, task (individual filters)
// - dateFrom/dateTo (applies to dateJoined)
// - sort (e.g. sort=name:asc or sort=name:asc,createdAt:desc)
// - pagination: page, limit
export async function listStaff(req: Request, res: Response) {
  try {
    const {
      search,
      role,
      active,
      task,
      staffId,
      name,
      dateFrom,
      dateTo,
      page = "1",
      limit = "10",
      sort = "createdAt:desc",
    } = req.query as Record<string, string>;

    const filter: any = {};

    // explicit filters
    if (role) filter.role = role;
    if (active !== undefined) filter.active = active === "true";
    if (staffId) filter.staffId = staffId.trim();
    if (name) filter.name = new RegExp(name.trim(), "i");
    if (task) {
      
      filter.tasksAssigned = new RegExp(task.trim(), "i");
    }

    // dateJoined range filter
    if (dateFrom || dateTo) {
      filter.dateJoined = {};
      if (dateFrom) {
        const df = new Date(dateFrom);
        if (!isNaN(df.getTime())) filter.dateJoined.$gte = df;
      }
      if (dateTo) {
        const dt = new Date(dateTo);
        if (!isNaN(dt.getTime())) filter.dateJoined.$lte = dt;
      }
      if (Object.keys(filter.dateJoined).length === 0) delete filter.dateJoined;
    }

    // Global search across allowed fields (explicitly excludes phone and email)
    if (search?.trim()) {
      const q = search.trim();
      // escape regex special chars to avoid unintended regex patterns
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const r = new RegExp(escaped, "i");

      filter.$or = [
        { name: r },
        { staffId: r },
        { address: r },
        { role: r },
        { notes: r },
        { tasksAssigned: r }, // will match any element in array
      ];
    }

    // Support multiple sort fields separated by comma: e.g. "name:asc,createdAt:desc"
    const sortObj: any = {};
    const sorts = (sort || "createdAt:desc").split(",");
    sorts.forEach((s) => {
      const [field, dir = "asc"] = s.split(":").map((x) => x.trim());
      if (field) sortObj[field] = dir.toLowerCase() === "desc" ? -1 : 1;
    });

    const pageNum = Math.max(parseInt(page as string) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit as string) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      StaffModel.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      StaffModel.countDocuments(filter),
    ]);

    res.json({ data, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    console.error("List staff error:", err);
    res.status(500).json({ error: "Failed to fetch staff" });
  }
}

// GET /api/staff/:id
export async function getStaffById(req: Request, res: Response) {
  try {
    const staff = await StaffModel.findOne({ staffId: req.params.id }).lean();

    if (!staff) return res.status(404).json({ error: "Staff not found" });
    res.json(staff);
  } catch (err) {
    console.error("Get staff error:", err);
    res.status(500).json({ error: "Failed to fetch staff" });
  }
}

// PUT /api/staff/:id
export async function updateStaff(req: Request, res: Response) {
  try {
    // If staffId is being updated, check for duplicates (excluding this document)
    if (req.body?.staffId) {
      const exists = await StaffModel.findOne({
        staffId: req.body.staffId,
        _id: { $ne: req.params.id },
      });
      if (exists) return res.status(409).json({ errors: { staffId: "staffId already exists" } });
    }

    const staff = await StaffModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
      context: "query", // ensure validators that rely on query context run correctly
    });
    if (!staff) return res.status(404).json({ error: "Staff not found" });
    res.json(staff);
  } catch (err: any) {
    console.error("Update staff error:", err?.message ?? err);
    if (err?.name === "ValidationError") {
      const errors: Record<string, string> = {};
      Object.keys(err.errors || {}).forEach((key) => {
        errors[key] = err.errors[key].message;
      });
      return res.status(400).json({ errors });
    }
    if (err?.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "staffId";
      return res.status(409).json({ errors: { [field]: `${field} already exists` } });
    }
    res.status(500).json({ error: "Failed to update staff" });
  }
}

// DELETE /api/staff/:id
export async function deleteStaff(req: Request, res: Response) {
  try {
    const staff = await StaffModel.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ error: "Staff not found" });
    res.json({ message: "Staff deleted" });
  } catch (err) {
    console.error("Delete staff error:", err);
    res.status(500).json({ error: "Failed to delete staff" });
  }
}
