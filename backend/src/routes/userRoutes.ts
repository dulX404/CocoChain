import express from "express";
import {
  protect,
  admin,
  InventoryManager,
  LogisticManager,
  FinanceManager,
} from "../middleware/authMiddleware.js";
import {
  authUser,
  forgotPasswordOTP,
  verifyOTP,
  resetPasswordOTP,
  verifyEmailWithOTP,
  resendVerificationOTP,
  registerUser,
} from "../controllers/userController.js";

const router = express.Router();

//console.log("🛠️ Setting up user routes...");

router.post("/register", registerUser);
//console.log("POST /register registered");

router.post("/login", authUser);
//console.log("POST /login registered");

router.post("/forgot-password-otp", forgotPasswordOTP);
//console.log("POST /forgot-password-otp registered");

router.post("/verify-otp", verifyOTP);
//console.log("POST /verify-otp registered");

router.put("/reset-password-otp", resetPasswordOTP);
//console.log("PUT /reset-password-otp registered");

router.post("/verify-email", verifyEmailWithOTP);
//console.log("POST /verify-email registered");

router.post("/resend-verification", resendVerificationOTP);
//console.log("POST /resend-verification registered");

export default router;
