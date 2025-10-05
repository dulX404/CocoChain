import mongoose, { Schema, Document, model } from "mongoose";

export interface IDelivery extends Document {
    orderId: string;   // reference to the order
    driverId?: string; // optional driver assignment
    pickup: {
        lat: number;
        lng: number;
        location: string;
    };
    dropoff: {
        lat: number;
        lng: number;
        location: string;
    };
    distance: number; // in km or meters
    fee: number; // delivery fee
    eta?: Date; // estimated time of arrival
    status: "pending" | "in_transit" | "delivered";
    createdAt?: Date;
    updatedAt?: Date;
}

const DeliverySchema = new Schema<IDelivery>(
    {
        orderId: { type: String, required: true },
        driverId: { type: String },
        pickup: {
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
            location: { type: String, required: true },
        },
        dropoff: {
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
            location: { type: String, required: true },
        },
        distance: { type: Number, required: true },
        fee: { type: Number, required: true },
        eta: { type: Date },
        status: { type: String, enum: ["pending", "in_transit", "delivered"], default: "pending" },
    },
    { timestamps: true }
);

const Delivery = model<IDelivery>("Delivery", DeliverySchema);
export default Delivery;
