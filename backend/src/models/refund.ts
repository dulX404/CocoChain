import mongoose, { Schema, Document } from "mongoose";

// Interface for uploaded files (images/evidence)
export interface UploadedFile {
  url: string;
  public_id: string;
}

// Refund document interface with optional rejectReason
export interface RefundDocument extends Document {
  userEmail: string;
  orderId: string;
  description: string;
  evidences: UploadedFile[];
  status: "Pending" | "Approved" | "Rejected";
  rejectReason?: "Lack of Evidence" | "Time Exceeded" | "Other" | undefined; // optional reason if rejected
  createdAt: Date;
}

// Refund schema
const RefundSchema = new Schema<RefundDocument>(
  {
    userEmail: { type: String, required: true },
    orderId: { type: String, required: true },
    description: { type: String, required: true },
    evidences: [
      {
        url: { type: String, required: true },
        public_id: { type: String, required: true },
      },
    ],
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    rejectReason: {
      type: String,
      enum: ["Lack of Evidence", "Time Exceeded", "Other"],
      required: false, // optional, only needed if rejected
    },
  },
  { timestamps: true }
);

// Export model
export default mongoose.model<RefundDocument>("Refund", RefundSchema);
