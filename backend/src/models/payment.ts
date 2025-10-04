import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  paymentId?: string;
  amount: number;
  method: "card" | "slip";
  status: "Pending" | "Succeeded" | "Failed";
  date: Date;
  slipUrl?: string;
  orderId: string; // ✅ added
}

const paymentSchema = new Schema<IPayment>({
  paymentId: { type: String },
  amount: { type: Number, required: true },
  method: { type: String, enum: ["card", "slip"], required: true },
  status: { type: String, enum: ["Pending", "Succeeded", "Failed"], default: "Pending" },
  date: { type: Date, default: Date.now },
  slipUrl: { type: String },
  orderId: { type: String, required: true }, // ✅ required
});

export default mongoose.model<IPayment>("Payment", paymentSchema);
