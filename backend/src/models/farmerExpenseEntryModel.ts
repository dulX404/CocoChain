import mongoose, { Document, Schema } from "mongoose";

export interface IFarmerExpenseEntry extends Document {
    farmerId: mongoose.Types.ObjectId;
    date: Date;
    category: "maintenance" | "fertilizer" | "pesticides" | "others";
    amount: number;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

const FarmerExpenseEntrySchema = new Schema<IFarmerExpenseEntry>(
    {
        farmerId: { 
            type: Schema.Types.ObjectId, 
            ref: "User", 
            required: true,
            index: true
        },
        date: { 
            type: Date, 
            required: true 
        },
        category: { 
            type: String, 
            enum: ["maintenance", "fertilizer", "pesticides", "others"],
            required: true 
        },
        amount: { 
            type: Number, 
            required: true,
            min: 0 
        },
        description: { 
            type: String,
            maxlength: 500 
        }
    },
    { timestamps: true }
);

// Index for efficient queries
FarmerExpenseEntrySchema.index({ farmerId: 1, date: -1 });

const FarmerExpenseEntry = mongoose.model<IFarmerExpenseEntry>("FarmerExpenseEntry", FarmerExpenseEntrySchema);
export default FarmerExpenseEntry;