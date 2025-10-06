import mongoose, { Schema, Document, model } from "mongoose";

export interface IOrder extends Document {
    buyerId: string;
    farmerId: string;
    listingId: mongoose.Types.ObjectId;
    quantity: number;
    driver?: mongoose.Types.ObjectId;
    status: "pending" | "in_transit" | "delivered" | "canceled" | "rejected" | "return";
    payment: "not-approved" | "approved";
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
    {
        buyerId: { type: String, required: true },
        farmerId: { type: String, required: true },
        listingId: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
        quantity: { type: Number, required: true },
        driver: {type: Schema.Types.ObjectId, ref: 'DriverProfile', default: null},
        status: { 
            type: String, 
            enum: ["pending", "in_transit", "delivered", "canceled", "rejected", "return"], 
            default: "pending" 
        },
        payment: { type: String, enum: ["not-approved", "approved"], default: "not-approved" },
    },
    { timestamps: true }
);

const Order = model<IOrder>("Order", OrderSchema);
export default Order;