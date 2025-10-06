import express from "express";
import {
    getFarmerIncome,
    getFarmerFinanceData,
    addExpenseEntry,
    getExpenseEntries,
    getFarmerExpenseByMonth,
    updateExpenseEntry,
    deleteExpenseEntry
} from "../controllers/farmerFinanceController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Income
router.get("/income", getFarmerIncome);

// Finance data (chart & summary)
router.get("/data", getFarmerFinanceData);

router.get("/expenses/month", getFarmerExpenseByMonth);


// Expense entries (CRUD)
router.post("/expense-entries", addExpenseEntry);
router.get("/expense-entries", getExpenseEntries);
router.put("/expense-entries/:entryId", updateExpenseEntry);
router.delete("/expense-entries/:entryId", deleteExpenseEntry);

export default router;