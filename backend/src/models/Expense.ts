import { Schema, model, Document } from 'mongoose';

export interface IExpense extends Document {
    driver: Schema.Types.ObjectId;
    order: Schema.Types.ObjectId;
    category: "fuel" | "toll" | "maintenance" | "parking" | "other";
    amount: number;
    date: Date;
    description?: string;
    status: "pending" | "approved" | "rejected";  // ADD THIS
    submittedAt?: Date;  // ADD THIS
    reviewedAt?: Date;  // ADD THIS
    reviewedBy?: Schema.Types.ObjectId;  // ADD THIS
}

const expenseSchema = new Schema<IExpense>(
    {
        driver: { type: Schema.Types.ObjectId, ref: "User", required: true },
        order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
        category: {
            type: String,
            enum: ["fuel", "toll", "maintenance", "parking", "other"],
            default: "other"
        },
        amount: { type: Number, required: true },
        date: { type: Date, required: true },
        description: { type: String },
        status: {  // ADD THIS
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },
        submittedAt: { type: Date },  // ADD THIS
        reviewedAt: { type: Date },  // ADD THIS
        reviewedBy: { type: Schema.Types.ObjectId, ref: "User" }  // ADD THIS
    },
    { timestamps: true }
);

export default model<IExpense>("Expense", expenseSchema);