import { Schema, model, Document } from 'mongoose';

export interface IServiceRecord {
    date: Date;
    description: string;
    cost: number;
    mileage: number;
    serviceCenter: string;
    nextServiceDue?: Date;
}

export interface IVehicle{
    make: string;
    model: string;
    year: number;
    capacityKg: number;
    licensePlate: string;
    status: 'available' | 'in_service' | 'out_of_service';
    currentDriver?: Schema.Types.ObjectId;
    driverAssignedDate?: Date;
    serviceRecords: IServiceRecord[];
}

const serviceRecordSchema = new Schema<IServiceRecord>(
    {
        date: {type: Date, required: true},
        description: {type: String, required: true},
        cost: {type: Number, required: true},
        mileage: {type: Number, required: true},
        serviceCenter: {type: String, required: true},
        nextServiceDue: {type: Date},
    }
);

const vehicleSchema = new Schema<IVehicle>(
    {
        make: {type: String, required: true},
        model: {type: String, required: true},
        year: {type: Number, required: true},
        capacityKg: {type: Number, required: true},
        licensePlate: {type: String, required: true, unique: true},
        status: {type: String, enum: ['available', 'in_service', 'out_of_service'], default: 'available'},
        currentDriver: {type: String, default: null},
        driverAssignedDate: {type: Date, default: null},
        serviceRecords: {type: [serviceRecordSchema], default: []},
    },
    {
        timestamps: true,
    }
);

export default model<IVehicle>("Vehicle", vehicleSchema);
