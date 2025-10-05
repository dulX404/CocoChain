import { Schema, model, Document } from "mongoose";

export interface IWareHouseDetails extends Document {
    name: string;
    location: {
        name: string;
        lat: number;
        lng: number;
    };
    createdAt?: Date;
    updatedAt?: Date;
}

const WareHouseDetailsSchema = new Schema<IWareHouseDetails>(
    {
        name: { type: String, required: true },
        location: {
            name: { type: String, required: true },
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
        },
    },
    {
        timestamps: true,
        collection: "warehouseDetails" // <- explicitly match your MongoDB collection
    }
);

const WareHouseDetails = model<IWareHouseDetails>("WareHouseDetails", WareHouseDetailsSchema);
export default WareHouseDetails;
