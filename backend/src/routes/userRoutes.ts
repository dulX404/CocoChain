import express  from "express";
import { protect, admin, InventoryManager, LogisticManager,  FinanceManager } from "../middleware/authMiddleware.js";
import User from "../models/userModel.js";
//import { generateFarmerReport } from "../controllers/reportController.js";
import { authUser } from "../controllers/userController.js";

const router = express.Router();

//router.post("/register", registerUser);
router.post("/login",authUser);

router 
    .route("/profile")
    //.get(protect, getUserProfile)
    //.put(protect, updateUserProfile);

/*
    router.get("/all-user", protect, admin, async (req, res) => {
        try {
            const users = await User.find().select("-password");
            res.json(users);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    });

 
    router.delete("/user/:id", protect, admin, async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        await user.deleteOne();
        res.json({ message: "User removed" });
    } else {
        res.status(404).json({ message: "User not found" });
    }
});
    
    router.put("/inventory/update", protect, InventoryManager, async (req, res) => {
       
        res.json({ message: "Inventory updated" });
    });

 
    router.put("/logistics/update", protect, LogisticManager, async (req, res) => {
        res.json({ message: "Logistics updated" });
    });

    
    router.get("/Finance/campaigns", protect, FinanceManager, async (req, res) => {
        res.json({ message: "Finance campaigns fetched" });
    });


    
    router.post("/forgot-password-otp", forgotPasswordOTP);
    router.post("/verify-otp", verifyOTP);
    router.put("/reset-password-otp", resetPasswordOTP);

 
    router.post("/verify-email", verifyEmailWithOTP);
    router.post("/resend-verification", resendVerificationOTP);


    router.get("/dashboard", protect, getUserDashboard);
    router.get("/dashboard/report", protect, generateFarmerReport);
*/
export default router;