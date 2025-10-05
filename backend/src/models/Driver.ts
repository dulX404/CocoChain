import { Schema, model, Document } from 'mongoose';

export interface IDriver extends Document {
    name: string;
    phone: string;
    licenseNumber: string;
    onDuty: boolean;
    currentOrder?: string;
    assignedVehicle?: Schema.Types.ObjectId;
}

const driverSchema = new Schema<IDriver>(
    {
        name: { type: String, required: true },
        phone: { type: String, required: true, unique: true },
        licenseNumber: { type: String, required: true, unique: true },
        onDuty: { type: Boolean, default: false },
        currentOrder: { type: String, default: null },
        assignedVehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', default: null },
    },
    {
        timestamps: true,
    }
);
const Driver = model<IDriver>('Driver', driverSchema);
export default Driver;