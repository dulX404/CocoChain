import { Document, Schema, model } from "mongoose"
import { v4 as uuidv4 } from "uuid";

export interface IListing extends Document {
    title: string;
    description: string;
    price: number;
    quantity: number;
    farmId: string;
    farmLocation: string;
    yield?: number;
    rating?: number;
    certification?: string[];
    createdAt?: Date;
    UserID: Schema.Types.ObjectId;
    images: {
        farm: string[];
        products: string[];
        certifications: string[];
        map?: string;
    },
    location?: {
        lat?: number;
        lng?: number;
    };
}

const ListingSchema = new Schema<IListing>({
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    farmId: { type: String, required: true, default: () => uuidv4() },
    farmLocation: { type: String, required: true },
    yield: { type: Number },
    rating: { type: Number, min: 0, max: 5 },
    certification: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
    UserID: { type: Schema.Types.ObjectId, ref: "User", required: true },
    images: {
        farm: { type: [String], default: [] },          // farm photos
        products: { type: [String], default: [] },      // product photos
        certifications: { type: [String], default: [] },// certificates
        map: { type: String },                          // single map snapshot
    },
    location: {
        lat: { type: Number, required: false },
        lng: { type: Number, required: false },
    },
});

const Listing = model<IListing>("Listing", ListingSchema);
export default Listing;