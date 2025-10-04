// src/models/Staff.js
import mongoose, { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";

const StaffSchema = new Schema(
  {
    staffId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      match: [/^EMP-\d{3}$/, "staffId must be in format EMP-001 (EMP-XXX)"],
    },
    name: {
      type: String,
      required: true,
      index: true,
      trim: true,
      // Only letters and spaces allowed
      match: [/^[A-Za-z\s]+$/, "Name must contain only letters and spaces"],
    },
    address: { type: String, required: true, trim: true },
    dateJoined: {
      type: Date,
      required: true,
      validate: {
        validator: function (v: Date) {
          // disallow future dates
          return v <= new Date();
        },
        message: "dateJoined cannot be in the future",
      },
    },
    role: {
      type: String,
      required: true,
      enum: ["Manager", "Supervisor", "Loader", "Driver", "Clerk", "Stock manager", "Other"],
      trim: true,
    },
    tasksAssigned: [{ type: String, trim: true }],
    phone: {
      type: String,
      // store as string of 10 digits; validation enforces exactly 10 digits
      match: [/^[0-9]{10}$/, "Phone must be exactly 10 digits"],
      trim: true,
    },
    email: {
      type: String,
      match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Invalid email"],
      lowercase: true,
      trim: true,
    },
    notes: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text index for fast full-text search across commonly searched fields.
// NOTE: we intentionally exclude phone & email from this text index.
StaffSchema.index({
  name: "text",
  staffId: "text",
  address: "text",
  role: "text",
  notes: "text",
  tasksAssigned: "text",
});

// Keep a compound index for common sorting/search if you like (optional).
StaffSchema.index({ name: 1, staffId: 1, role: 1 });

export type Staff = InferSchemaType<typeof StaffSchema>;
export const StaffModel = mongoose.model<Staff>("Staff", StaffSchema);
