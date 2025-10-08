import Refund from "../models/refund.js";
import type { Request, Response } from "express";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { Email } from "../utils/email.js";

// ✅ Submit refund (only buyers can submit)
// ✅ Submit refund (only buyers can submit)
export const submitRefund = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user; // ✅ Comes from JWT via protect middleware

    if (!user || user.role !== "buyer") {
      return res.status(403).json({ message: "Only buyers can submit refunds" });
    }

    const { orderId, description } = req.body;

    if (!orderId || !description) {
      return res
        .status(400)
        .json({ message: "Order ID and description are required" });
    }

    // Check for uploaded evidence files
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    // Map uploaded files (assuming multer or cloudinary middleware)
    const evidences = (req.files as Express.Multer.File[]).map((file) => ({
      url: file.path,
      public_id: file.filename,
    }));

    // Create refund record linked to the authenticated user
    const refund = new Refund({
      userEmail: user.email, // ✅ Automatically from JWT
      orderId,
      description,
      evidences,
    });

    await refund.save();

    return res.status(201).json({
      message: "Refund submitted successfully",
      refund,
    });
  } catch (err) {
    console.error("❌ submitRefund error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all refunds
export const getAllRefunds = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;

    let refunds;
    if (user && user.role === "admin") {
      // Admin can see all refunds
      refunds = await Refund.find().sort({ createdAt: -1 });
    } else if (user && user.role === "user") {
      // User can only see their own refunds
      refunds = await Refund.find({ userEmail: user.email }).sort({
        createdAt: -1,
      });
    } else {
      return res.status(403).json({ message: "Unauthorized" });
    }

    res.json(refunds);
  } catch (err) {
    console.error("❌ getAllRefunds error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update refund (usually admin action)
export const updateRefund = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, orderId, description, rejectReason } = req.body;

    const refund = await Refund.findById(id);
    if (!refund) return res.status(404).json({ message: "Refund not found" });

    let statusChanged = false;

    if (status && ["Pending", "Approved", "Rejected"].includes(status)) {
      if (refund.status !== status) {
        refund.status = status;
        statusChanged = true;
      }
    }

    if (orderId) refund.orderId = orderId;
    if (description) refund.description = description;

    if (status === "Rejected") {
      if (!rejectReason) {
        return res
          .status(400)
          .json({ message: "Reject reason is required when rejecting" });
      }
      refund.rejectReason = rejectReason;
    } else {
      refund.rejectReason = undefined; // clear reject reason
    }

    await refund.save();

    // Send email if status changed
    if (statusChanged && (status === "Approved" || status === "Rejected")) {
      let text = `Hello,\n\nYour refund for Order ID ${refund.orderId} has been ${status.toLowerCase()}.`;

      if (status === "Rejected" && refund.rejectReason) {
        text += `\nReason: ${refund.rejectReason}`;
      }

      text += "\n\nThank you.";
      await Email(refund.userEmail, `Refund ${status}`, text);
    }

    res.json({ message: "Refund updated successfully", refund });
  } catch (err) {
    console.error("❌ updateRefund error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete refund (admin only)
export const deleteRefund = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admins can delete refunds" });
    }

    const { id } = req.params;
    const refund = await Refund.findByIdAndDelete(id);
    if (!refund) return res.status(404).json({ message: "Refund not found" });

    res.json({ message: "Refund deleted successfully" });
  } catch (err) {
    console.error("❌ deleteRefund error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
