import mongoose, { Document, Schema } from "mongoose";

export interface IFarmerExpense extends Document {
    farmerId: mongoose.Types.ObjectId;
    month: number;
    year: number;
    maintenance: number;
    fertilizer: number;
    pesticides: number;
    others: number;
    totalExpense: number;
    createdAt: Date;
    updatedAt: Date;
}

const FarmerExpenseSchema = new Schema<IFarmerExpense>(
    {
        farmerId: { 
            type: Schema.Types.ObjectId, 
            ref: "User", 
            required: true 
        },
        month: { 
            type: Number, 
            required: true, 
            min: 1, 
            max: 12 
        },
        year: { 
            type: Number, 
            required: true 
        },
        maintenance: { 
            type: Number, 
            default: 0, 
            min: 0 
        },
        fertilizer: { 
            type: Number, 
            default: 0, 
            min: 0 
        },
        pesticides: { 
            type: Number, 
            default: 0, 
            min: 0 
        },
        others: { 
            type: Number, 
            default: 0, 
            min: 0 
        },
        totalExpense: { 
            type: Number, 
            required: true, 
            default: 0 
        }
    },
    { timestamps: true }
);

FarmerExpenseSchema.index({ farmerId: 1, month: 1, year: 1 }, { unique: true });

FarmerExpenseSchema.pre<IFarmerExpense>("save", function (next) {
    this.totalExpense = this.maintenance + this.fertilizer + this.pesticides + this.others;
    next();
});

const FarmerExpense = mongoose.model<IFarmerExpense>("FarmerExpense", FarmerExpenseSchema);
export default FarmerExpense;