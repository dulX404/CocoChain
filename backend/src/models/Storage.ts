import mongoose, { Document, Schema } from "mongoose";

export interface IStorage extends Document {
  storageLocId: string;
  storageLocation: string;
  space: number;
  availability: "Available" | "Occupied";
  createdAt?: Date;
  updatedAt?: Date;
}

const StorageSchema: Schema = new Schema(
  {
    storageLocId: { type: String, required: true, unique: true, trim: true },
    storageLocation: { type: String, required: true, trim: true },
    space: { type: Number, required: true },
    availability: {
      type: String,
      enum: ["Available", "Occupied"],
      default: "Available",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IStorage>("Storage", StorageSchema);
export const StorageModel = mongoose.model<Storage>("Storage", StorageSchema);