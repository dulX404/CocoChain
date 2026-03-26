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
  registerBuyer,
  getEmployees,
  addEmployee,
  editEmployee,
  deleteEmployee,
  getMyProfile,
  updateMyProfile,
  updateMyEmail,
  changeMyPassword
} from "../controllers/userController.js";

const router = express.Router();

//console.log("🛠️ Setting up user routes...");

router.post("/register", registerUser);
//console.log("POST /register registered");
router.post("/register-buyer", registerBuyer);
console.log("POST /register-buyer registered");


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


//employee management 

router.get("/employees", protect, admin, getEmployees);
//console.log("get /employees registered");

router.post("/employees", protect, admin, addEmployee);

router.put("/employees/:id", protect, admin, editEmployee);
//console.log("put /employees/:id registered");

router.delete("/employees/:id", protect, admin, deleteEmployee);

//profile management

router.get("/profile", protect, getMyProfile);
router.put("/profile", protect, updateMyProfile);
router.get("/my-profile", protect, getMyProfile);
router.put("/update-email", protect, updateMyEmail);
router.put("/change-password", protect, changeMyPassword);


export default router;
