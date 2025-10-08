import mongoose, { Document, Schema, Types } from "mongoose";
import bcrypt from "bcrypt";

// ---- Interface ----
export interface IUser extends Document {
    _id: Types.ObjectId;
    name: string;
    email: string;
    phone: string;
    password: string;
    role: "user" | "buyer" | "admin" | "InventoryManager" | "OperationsManager" | "FinanceManager" | "Driver";

    //aditional fields
    address?: string;
    city?: string;
    district?: string;
    nic?: string;
    gender?: "male" | "female" | "other";
    dateOfBirth?: Date;

    isVerified?: boolean;
    emailVerificationOTP?: number | undefined; // lowercase 'number'
    emailVerificationExpire?: Date | undefined;
    otp?: number | undefined;
    otpExpire?: Date | undefined;

    createdAt: Date;
    updatedAt: Date;
    matchPassword(enteredPassword: string): Promise<boolean>;
}

// ---- Schema ----
const userSchema: Schema<IUser> = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        phone: {
            type: String,
            required: true,
            validate: {
                validator: function (v: string) {
                    return /^\d{10}$/.test(v);
                },
                message: "Phone number must be exactly 10 digits",
            },
        },
        role: {
            type: String,
            enum: ["user","buyer" ,"admin", "InventoryManager", "OperationsManager", "FinanceManager", "Driver"],
            default: "user",
        },

        //aditional fields
        address: {type: String, trim: true },
        city: {type: String, trim: true},
        district: {type: String, trim: true},
        nic: {type: String, 
            trim: true,
            validate: {
                validator: function (v: string) {
                     if (!v) return true; // Allow empty since it's optional
                    return /^(\d{9}[VvXx]|\d{12})$/.test(v);
                },
                message: "NIC must be 9 digits or 12 digits",
            },
        },

        gender: {
            type: String,
            enum: ["male","female","other"]
        },
        dateOfBirth: {type: Date},

        isVerified: { type: Boolean, default: false },
        emailVerificationOTP: { type: Number }, // explicitly type Number
        emailVerificationExpire: { type: Date },
        otp: { type: Number },
        otpExpire: { type: Date },
    },
    { timestamps: true }
);

// ---- Hash password before saving ----
userSchema.pre<IUser>("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// ---- Compare password method ----
userSchema.methods.matchPassword = async function (enteredPassword: string) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model<IUser>("User", userSchema);

export default User;
