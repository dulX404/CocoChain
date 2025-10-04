import mongoose, { Document, Model, Schema } from "mongoose";
import type{ IStorage } from "./Storage.js";

export interface IStockBatch extends Document {
  stockID: string;
  supplier: string;
  buyer: string;
  purchaseDate: Date;
  deliveryDate?: Date;
  deliveryAddress: string;
  storageLocation?: IStorage["_id"];
  quantity: number;
  otherInfo?: string;
  status: "pending" | "delivered";
}

interface IStockBatchModel extends Model<IStockBatch> {
  generateStockID(): Promise<string>;
}

const stockBatchSchema = new Schema<IStockBatch, IStockBatchModel>(
  {
    stockID: { type: String, unique: true, index: true },
    supplier: { type: String, required: true },
    buyer: { type: String, required: true },
    purchaseDate: { type: Date, required: true },
    deliveryDate: { type: Date },
    deliveryAddress: { type: String, required: true },
    storageLocation: { type: Schema.Types.ObjectId, ref: "Storage" },
    quantity: { type: Number, required: true },
    otherInfo: { type: String, default: "" },
    status: { type: String, enum: ["pending", "delivered"], default: "pending" }
  },
  { timestamps: true }
);

// Static method to generate stockID
stockBatchSchema.statics.generateStockID = async function (): Promise<string> {
  let attempt = (await this.countDocuments()) + 1;
  let candidate = `STK-${String(attempt).padStart(3, "0")}`;
  while (await this.exists({ stockID: candidate })) {
    attempt += 1;
    candidate = `STK-${String(attempt).padStart(3, "0")}`;
  }
  return candidate;
};

// ✅ Removed pre-save hook for auto-status

const StockBatch = mongoose.model<IStockBatch, IStockBatchModel>("StockBatch", stockBatchSchema);
export default StockBatch;
