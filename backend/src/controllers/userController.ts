import crypto from "crypto";
import type { Request, Response } from "express";
import User, { type IUser } from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import { sendEmail } from "../utils/sendEmail.js";
// import Farm from "../models/farmModel.js";
// import Product from "../models/farmProductModel.js";

// ---------------------
// REGISTER USER (with email verification)
// ---------------------
export const registerUser = async (req: Request, res: Response) => {
    const { name, email, phone, password, role } = req.body;

    try {
        const userExists = await User.findOne({ email }).exec();
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({
            name,
            email,
            phone,
            password,
            role: role || "user",
            isVerified: false,
        }) as IUser;

        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpire = new Date(Date.now() + 10 * 60 * 1000);

        user.emailVerificationOTP = otp;
        user.emailVerificationExpire = otpExpire;
        await user.save();

        const message = `Welcome to CocoChain! Your verification code is ${otp}. It expires in 10 minutes.`;

        await sendEmail({
            to: user.email,
            subject: "Verify your CocoChain account",
            text: message,
        });

        res.status(201).json({
            message: "Registration successful. Please check your email for the OTP to verify your account.",
        });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

//register as buyer
export const registerBuyer = async (req: Request, res: Response) => {
    const { name, email, phone, password } = req.body;

    try {
        const userExists = await User.findOne({ email }).exec();
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({
            name,
            email,
            phone,
            password,
            role: "buyer",   // force buyer role here
            isVerified: false,
        }) as IUser;

        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpire = new Date(Date.now() + 10 * 60 * 1000);

        user.emailVerificationOTP = otp;
        user.emailVerificationExpire = otpExpire;
        await user.save();

        const message = `Welcome to CocoChain! Your verification code is ${otp}. It expires in 10 minutes.`;

        await sendEmail({
            to: user.email,
            subject: "Verify your CocoChain buyer account",
            text: message,
        });

        res.status(201).json({
            message: "Buyer registration successful. Please check your email for the OTP to verify your account.",
        });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};


// ---------------------
// VERIFY EMAIL WITH OTP
// ---------------------
export const verifyEmailWithOTP = async (req: Request, res: Response) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;
    if (!user) return res.status(404).json({ message: "User not found" });

    if (
        !user.emailVerificationOTP ||
        user.emailVerificationOTP !== Number(otp) ||
        !user.emailVerificationExpire ||
        user.emailVerificationExpire < new Date()
    ) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });
};

// ---------------------
// RESEND OTP
// ---------------------
export const resendVerificationOTP = async (req: Request, res: Response) => {
    const { email } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "User already verified" });

    const otp = Math.floor(100000 + Math.random() * 900000);
    user.emailVerificationOTP = otp;
    user.emailVerificationExpire = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const message = `Your new CocoChain verification code is ${otp}. It expires in 10 minutes.`;

    await sendEmail({
        to: user.email,
        subject: "Resend CocoChain verification code",
        text: message,
    });

    res.json({ message: "Verification OTP resent" });
};

// ---------------------
// USER LOGIN
// ---------------------
export const authUser = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;
    if (user && (await user.matchPassword(password))) {
        if (!user.isVerified) {
            return res.status(401).json({ message: "Please verify your email before logging in." });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id.toString()),
        });
    } else {
        res.status(401).json({ message: "Invalid Email or password" });
    }
};

// ---------------------
// FORGOT PASSWORD OTP
// ---------------------
export const forgotPasswordOTP = async (req: Request, res: Response) => {
    const { email } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpExpire = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = otp;
    user.otpExpire = otpExpire;
    await user.save();

    const message = `Your CocoChain account OTP is ${otp}. It expires in 10 minutes.`;

    try {
        await sendEmail({
            to: user.email,
            subject: "CocoChain OTP",
            text: message,
        });
        res.json({ message: "OTP sent to your email" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ---------------------
// VERIFY OTP
// ---------------------
export const verifyOTP = async (req: Request, res: Response) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;

    if (!user || user.otp !== Number(otp) || !user.otpExpire || user.otpExpire < new Date()) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    res.json({ message: "OTP verified successfully", canChangePassword: true });
};

// ---------------------
// RESET PASSWORD AFTER OTP
// ---------------------
export const resetPasswordOTP = async (req: Request, res: Response) => {
    const { email, otp, password } = req.body;

    const user = await User.findOne({ email }).exec() as IUser | null;

    if (!user || user.otp !== Number(otp) || !user.otpExpire || user.otpExpire < new Date()) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.password = password;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.json({ message: "Password changed successfully" });
};
// ---------------------
// GET USER PROFILE WITH ADDITIONAL INFO
// ---------------------
export const getMyProfile = async (req: any, res: Response) => {
    try {
        // req.user comes from protect middleware
        const user = await User.findById(req.user._id).select("-password -otp -otpExpire -emailVerificationOTP -emailVerificationExpire").exec() as IUser | null;
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                address: user.address,
                city: user.city,
                district: user.district,
                nic: user.nic,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ---------------------
// UPDATE PROFILE INFORMATION
// ---------------------
export const updateMyProfile = async (req: any, res: Response) => {
    try {
        const userId = req.user._id;
        const { name, phone, address, city, district, nic, gender, dateOfBirth } = req.body;

        const user = await User.findById(userId).exec() as IUser | null;
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Update basic info
        if (name) user.name = name;
        if (phone) user.phone = phone;
        
        // Update optional profile fields
        if (address !== undefined) user.address = address;
        if (city !== undefined) user.city = city;
        if (district !== undefined) user.district = district;
        if (nic !== undefined) user.nic = nic;
        if (gender !== undefined) user.gender = gender;
        if (dateOfBirth !== undefined) user.dateOfBirth = new Date(dateOfBirth);

        await user.save();

        res.json({
            success: true,
            message: "Profile updated successfully",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                address: user.address,
                city: user.city,
                district: user.district,
                nic: user.nic,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth
            }
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ---------------------
// UPDATE EMAIL (requires re-verification)
// ---------------------
export const updateMyEmail = async (req: any, res: Response) => {
    try {
        const userId = req.user._id;
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findById(userId).exec() as IUser | null;
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Verify password before allowing email change
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect password" });
        }

        // Check if new email is already taken
        const emailExists = await User.findOne({ email, _id: { $ne: userId } }).exec();
        if (emailExists) {
            return res.status(400).json({ message: "Email already in use" });
        }

        // Generate OTP for new email verification
        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpire = new Date(Date.now() + 10 * 60 * 1000);

        user.email = email;
        user.isVerified = false;
        user.emailVerificationOTP = otp;
        user.emailVerificationExpire = otpExpire;
        await user.save();

        // Send verification email
        const message = `Your CocoChain email change verification code is ${otp}. It expires in 10 minutes.`;
        await sendEmail({
            to: user.email,
            subject: "Verify your new email",
            text: message,
        });

        res.json({
            success: true,
            message: "Email updated. Please verify your new email with the OTP sent."
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ---------------------
// CHANGE PASSWORD (while logged in)
// ---------------------
export const changeMyPassword = async (req: any, res: Response) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ 
                message: "Current password, new password, and confirm password are required" 
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "New passwords do not match" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const user = await User.findById(userId).exec() as IUser | null;
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Verify current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        // Update password (will be hashed by pre-save hook)
        user.password = newPassword;
        await user.save();

        res.json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get all employees with optional filtering
export const getEmployees = async (req: Request, res: Response) => {
    const { role, name } = req.query;

    try {
        const filter: any = {};
        if (role) filter.role = role;
        if (name) filter.name = { $regex: name, $options: "i" };

        const employees = await User.find(filter).select("-password").exec();
        res.json(employees);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Add new employee
export const addEmployee = async (req: Request, res: Response) => {
    const { name, email, phone, password, role } = req.body;

    try {
        const exists = await User.findOne({ email }).exec();
        if (exists) return res.status(400).json({ message: "Email already exists" });

        const employee = await User.create({ name, email, phone, password, role, isVerified: true });
        res.status(201).json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Edit employee
export const editEmployee = async (req: Request, res: Response) => {
    console.log("Edit Employee ID:", req.params.id, "Body:", req.body);
    const { id } = req.params;
    const { name, email, phone, role } = req.body;

    try {
        const employee = await User.findById(id).exec();
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        employee.name = name || employee.name;
        employee.email = email || employee.email;
        employee.phone = phone || employee.phone;
        employee.role = role || employee.role;

        await employee.save();
        res.json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Delete employee
export const deleteEmployee = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const employee = await User.findByIdAndDelete(id).exec();
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        res.json({ message: "Employee deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

