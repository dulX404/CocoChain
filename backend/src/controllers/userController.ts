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
// GET USER PROFILE
// ---------------------
export const getUserProfile = async (req: any, res: Response) => {
    try {
        const user = await User.findById(req.user._id).select("-password").exec() as IUser | null;
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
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
/*
// ---------------------
// USER DASHBOARD
// ---------------------
export const getUserDashboard = async (req: any, res: Response) => {
    try {
        const userId = req.user._id;

        const farms = await Farm.find({ user: userId })
            .populate({
                path: "products",
                select: "name category price createdAt",
            })
            .select("name address district products createdAt")
            .exec();

        res.json({ farms });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};*/
