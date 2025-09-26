import crypto from "crypto";
import type { Request, Response } from "express";
import User from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
//import { sendEmail } from "../utils/sendEmail.js";
//import Farm from "../models/farmModel.js";
//import Product from "../models/farmProductModel.js";

/*
//register user( with email verification)

export const registerUser = async (req: Request, res: Response) => {
  const { name, email, phone, password, role } = req.body;

  try{
 
  const userExists = await User.findOne({ email });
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
  });

  if (!user) {
    return res.status(400).json({ message: "Invalid user data" });
  }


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
    res.status(400).json ({ message: error.message });
}

};

//verifyEmailWithOtp
export const verifyEmailWithOTP = async (req: Request, res: Response) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });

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

  res.json({message: "Email verified successfully"});

};
//resend OTP
export const resendVerificationOTP = async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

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

*/

//user login

export const authUser = async(req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email});
    if (user && (await user.matchPassword(password))){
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

    }else {
        res.status(401).json({ message:"Invalid Email or password"});
    }

};

//get user profile
export const getUserProfile = async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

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

/*

//update user profile
export const updateUserProfile = async (req: any, res: Response) => {

    try{
    const user = await User.findById(req.user._id);

    if(!user){
        return res.status(404).json({ message: "User not found" });
    }
 
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phone = req.body.phone || user.phone;

  
    if (req.body.password){
        user.password = req.body.password;
    }

 
    const updatedUser = await user.save();



    res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        token: generateToken(updatedUser._id.toString()),
    });
    }
    catch(error: any){
    res.status(500).json({ message: error.message })
    }
};

export const forgotPasswordOTP = async (req: Request, res: Response) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000); 
    const otpExpire = new Date(Date.now() + 10 * 60 * 1000); 

    user.otp = otp;
    user.otpExpire = otpExpire;
    await user.save();

    const message = `Your CocoChain's accounts OTP is ${otp}. It expires in 10 minutes.`;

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

// Verify OTP
export const verifyOTP = async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.otp !== Number(otp) || !user.otpExpire || user.otpExpire < new Date()) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

   
    res.json({ message: "OTP verified successfully", canChangePassword: true });
};

// Reset password after OTP
export const resetPasswordOTP = async (req: Request, res: Response) => {
    const { email, otp, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.otp !== Number(otp) || !user.otpExpire || user.otpExpire < new Date()) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.password = password;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.json({ message: "Password changed successfully" });
};

// User dashboard (farmer)
export const getUserDashboard = async (req: any, res: Response) => {
  try {
    const userId = req.user._id;


    const farms = await Farm.find({ user: userId })
      .populate({
        path: "products",
        select: "name category price createdAt", // fields from product
      })
      .select("name address district products createdAt"); // fields from farm

    res.json({ farms });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};*/