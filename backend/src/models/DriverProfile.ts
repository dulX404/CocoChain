import { Schema, model, Document } from 'mongoose';

export interface IDriverProfile extends Document {
  userId: Schema.Types.ObjectId; // Reference to User table
  licenseNumber: string;
  licenseExpiry: Date;
  experience: number; // years of experience
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  address: {
    houseNo: { type: String, required: true }
    street: string;
    city: string;
    province: string;
    postalCode: string;
  };
  currentLocation?: {
    lat: number;
    lng: number;
    lastUpdated: Date;
  };
  status: 'active' | 'inactive' | 'suspended' | 'on_leave';
  availability: 'available' | 'on_duty' | 'unavailable';
  currentVehicleId?: Schema.Types.ObjectId;
  currentOrderId?: Schema.Types.ObjectId;
  
  // Performance Metrics
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  averageRating: number;
  onTimeDeliveryPercentage: number;
  totalDistanceDriven: number; // in km
  
  // Employment Details
  joinDate: Date;
  employmentType: 'full_time' | 'part_time' | 'contract';
  salary?: number;
  
  createdAt: Date;
  updatedAt: Date;
}

const driverProfileSchema = new Schema<IDriverProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    licenseNumber: {
      type: String,
      required: true,
      unique: true
    },
    licenseExpiry: {
      type: Date,
      required: true
    },
    experience: {
      type: Number,
      default: 0
    },
    emergencyContact: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      relationship: { type: String, required: true }
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      province: { type: String, required: true },
      postalCode: { type: String, required: true }
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'on_leave'],
      default: 'active'
    },
    availability: {
      type: String,
      enum: ['available', 'on_duty', 'unavailable'],
      default: 'available'
    },
    currentVehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null
    },
    currentOrderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      default: null
    },
    totalDeliveries: {
      type: Number,
      default: 0
    },
    completedDeliveries: {
      type: Number,
      default: 0
    },
    cancelledDeliveries: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    onTimeDeliveryPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    currentLocation: {
      lat: { type: Number },
      lng: { type: Number },
      lastUpdated: { type: Date }
    },
    totalDistanceDriven: {
      type: Number,
      default: 0
    },
    joinDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'part_time', 'contract'],
      required: true,
      default: 'full_time'
    },
    salary: {
      type: Number,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default model<IDriverProfile>('DriverProfile', driverProfileSchema);