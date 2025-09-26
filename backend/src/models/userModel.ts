import mongoose, { Document, Schema, Types } from "mongoose";
import bcrypt from "bcrypt";

export interface IUser extends Document{
    _id: Types.ObjectId;
    name : string;
    email: string;
    phone: string;
    password: string;
    role: "user" | "admin" | "InventoryManager" | "LogisticManager" | "FinanceManager";
   
    isVerified?: boolean;
    emailVerificationOTP?: Number;
    emailVerificationExpire?: Date;
    //otp
    otp?: number;
    otpExpire?: Date;
    createdAt: Date;
    matchPassword(enteredPassword: string): Promise<boolean>;
}


const userSchema: Schema<IUser> = new mongoose.Schema(
    {
        name: {type: String, required:true, trim: true},
        email: {type: String, required: true, lowercase:true, trim:true},
        password: {
            type: String,
            required: true,
            /*validate: {
                validator: function (v: string) {
                    if (!v) return false; // reject empty passwords
                    return /^(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{4,10}$/.test(v.trim());
                },
                message:
                    "Password must be 4-10 characters long and include at least one special character",
            },*/
        },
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
        role: {type: String, 
                enum: ["user","admin","InventoryManager","LogisticManager","FinanceManager"],
                default: "user"},
      
        isVerified: { type: Boolean, default: false },
        emailVerificationOTP: Number,
        emailVerificationExpire: Date,
        //otp
        otp: Number,
        otpExpire: Date,
    },
    { timestamps: true}
    
);

//hashpassword

userSchema.pre<IUser>("save", async function (next) {
    if(!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
    
});

//compare password


userSchema.methods.matchPassword = async function (enteredPassword: string) {

    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model<IUser>("User", userSchema);

export default User;