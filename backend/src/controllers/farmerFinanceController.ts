import type { Request, Response } from "express";
import Order from "../models/Order.js";
import Listing from "../models/Listing.js";
import FarmerExpenseEntry from "../models/farmerExpenseEntryModel.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";

interface MonthlyFinance {
    month: number;
    year: number;
    monthName: string;
    income: number;
    expenses: number;
    profit: number;
}

// Get farmer income data
export const getFarmerIncome = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        
        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const monthlyIncome = await Order.aggregate([
            {
                $match: {
                    farmerId: farmerId.toString(),
                    payment: "approved"
                }
            },
            {
                $lookup: {
                    from: "listings",
                    localField: "listingId",
                    foreignField: "_id",
                    as: "listing"
                }
            },
            {
                $unwind: "$listing"
            },
            {
                $project: {
                    month: { $month: "$updatedAt" },
                    year: { $year: "$updatedAt" },
                    income: { 
                        $multiply: ["$quantity", "$listing.price"] 
                    }
                }
            },
            {
                $group: {
                    _id: { month: "$month", year: "$year" },
                    totalIncome: { $sum: "$income" }
                }
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 }
            }
        ]);

        res.status(200).json({ 
            success: true, 
            data: monthlyIncome 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Add new expense entry
export const addExpenseEntry = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { date, category, amount, description } = req.body;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!date || !category || amount === undefined) {
            return res.status(400).json({ 
                message: "Date, category, and amount are required" 
            });
        }

        const entry = await FarmerExpenseEntry.create({
            farmerId,
            date: new Date(date),
            category,
            amount,
            description
        });

        res.status(201).json({ 
            success: true, 
            data: entry,
            message: "Expense entry added successfully" 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Get all expense entries for a farmer
export const getExpenseEntries = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { month, year, category } = req.query;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        let query: any = { farmerId };

        // Filter by month/year if provided
        if (month && year) {
            const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
            const endDate = new Date(parseInt(year as string), parseInt(month as string), 0, 23, 59, 59);
            query.date = { $gte: startDate, $lte: endDate };
        }

        // Filter by category if provided
        if (category) {
            query.category = category;
        }

        const entries = await FarmerExpenseEntry.find(query).sort({ date: -1 });

        res.status(200).json({ 
            success: true, 
            data: entries 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Update expense entry
export const updateExpenseEntry = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { entryId } = req.params;
        const { date, category, amount, description } = req.body;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const entry = await FarmerExpenseEntry.findOneAndUpdate(
            { _id: entryId, farmerId },
            { date, category, amount, description },
            { new: true, runValidators: true }
        );

        if (!entry) {
            return res.status(404).json({ 
                success: false,
                message: "Expense entry not found" 
            });
        }

        res.status(200).json({ 
            success: true, 
            data: entry,
            message: "Expense entry updated successfully" 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Delete expense entry
export const deleteExpenseEntry = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { entryId } = req.params;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const entry = await FarmerExpenseEntry.findOneAndDelete({ 
            _id: entryId, 
            farmerId 
        });

        if (!entry) {
            return res.status(404).json({ 
                success: false,
                message: "Expense entry not found" 
            });
        }

        res.status(200).json({ 
            success: true, 
            message: "Expense entry deleted successfully" 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Get farmer finance data (income, expenses, profit) - now using individual entries
export const getFarmerFinanceData = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { year } = req.query;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const currentYear = year ? parseInt(year as string) : new Date().getFullYear();

        // Get income data
        const incomeData = await Order.aggregate([
            {
                $match: {
                    farmerId: farmerId.toString(),
                    payment: "approved"
                }
            },
            {
                $lookup: {
                    from: "listings",
                    localField: "listingId",
                    foreignField: "_id",
                    as: "listing"
                }
            },
            {
                $unwind: "$listing"
            },
            {
                $project: {
                    month: { $month: "$updatedAt" },
                    year: { $year: "$updatedAt" },
                    income: { 
                        $multiply: ["$quantity", "$listing.price"] 
                    }
                }
            },
            {
                $match: {
                    year: currentYear
                }
            },
            {
                $group: {
                    _id: "$month",
                    totalIncome: { $sum: "$income" }
                }
            }
        ]);

        // Aggregate expenses from individual entries
        const expenseData = await FarmerExpenseEntry.aggregate([
            {
                $match: {
                    farmerId: farmerId,
                    date: {
                        $gte: new Date(currentYear, 0, 1),
                        $lte: new Date(currentYear, 11, 31, 23, 59, 59)
                    }
                }
            },
            {
                $project: {
                    month: { $month: "$date" },
                    category: "$category",
                    amount: "$amount"
                }
            },
            {
                $group: {
                    _id: { 
                        month: "$month",
                        category: "$category"
                    },
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const incomeMap = new Map();
        incomeData.forEach(item => {
            incomeMap.set(item._id, item.totalIncome);
        });

        // Build expense map by month with category breakdown
        const expenseMap = new Map();
        expenseData.forEach(item => {
            const month = item._id.month;
            const category = item._id.category;
            
            if (!expenseMap.has(month)) {
                expenseMap.set(month, {
                    maintenance: 0,
                    fertilizer: 0,
                    pesticides: 0,
                    others: 0,
                    totalExpense: 0
                });
            }
            
            const monthExpenses = expenseMap.get(month);
            monthExpenses[category] = item.total;
            monthExpenses.totalExpense += item.total;
        });

        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        const financeData: MonthlyFinance[] = [];
        let totalIncome = 0;
        let totalExpenses = 0;
        let totalProfit = 0;

        for (let month = 1; month <= 12; month++) {
            const income = incomeMap.get(month) || 0;
            const expense = expenseMap.get(month);
            const expenses = expense?.totalExpense || 0;
            const profit = income - expenses;

            totalIncome += income;
            totalExpenses += expenses;
            totalProfit += profit;

            financeData.push({
                month,
                year: currentYear,
                monthName: monthNames[month - 1] || 'Unknown',
                income: parseFloat(income.toFixed(2)),
                expenses: parseFloat(expenses.toFixed(2)),
                profit: parseFloat(profit.toFixed(2))
            });
        }

        res.status(200).json({
            success: true,
            data: {
                monthlyData: financeData,
                summary: {
                    totalIncome: parseFloat(totalIncome.toFixed(2)),
                    totalExpenses: parseFloat(totalExpenses.toFixed(2)),
                    totalProfit: parseFloat(totalProfit.toFixed(2)),
                    year: currentYear
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get expense breakdown by month (aggregated from entries)
export const getFarmerExpenseByMonth = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        const { month, year } = req.query;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!month || !year) {
            return res.status(400).json({ 
                message: "Month and year are required" 
            });
        }

        const monthNum = parseInt(month as string);
        const yearNum = parseInt(year as string);

        // Aggregate expenses for the specified month
        const expenses = await FarmerExpenseEntry.aggregate([
            {
                $match: {
                    farmerId: farmerId,
                    date: {
                        $gte: new Date(yearNum, monthNum - 1, 1),
                        $lte: new Date(yearNum, monthNum, 0, 23, 59, 59)
                    }
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const expenseBreakdown = {
            maintenance: 0,
            fertilizer: 0,
            pesticides: 0,
            others: 0,
            totalExpense: 0
        };

        expenses.forEach(item => {
            expenseBreakdown[item._id as keyof typeof expenseBreakdown] = item.total;
            expenseBreakdown.totalExpense += item.total;
        });

        res.status(200).json({
            success: true,
            data: expenseBreakdown
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};