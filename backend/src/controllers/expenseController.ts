// // controllers/expenseController.ts
// import type { Request, Response, NextFunction } from "express";
// import Expense from "../models/Expense.js";
// import Order from "../models/Order.js";

// // CREATE
// // export const createExpense = async (req: Request, res: Response) => {
// //   try {
// //     let { driver, order } = req.body;

// //     // If not provided by client, auto-attach from the latest order
// //     if (!order || !driver) {
// //       const latestOrder = await Order.findOne().sort({ createdAt: -1 });
// //       if (!latestOrder) {
// //         return res.status(400).json({ message: "No order found to attach expense to" });
// //       }
// //       order = latestOrder._id;
// //       driver = latestOrder.driver;
// //     }

// //     const expense = await Expense.create({
// //       driver,
// //       order,
// //       category: req.body.category || "other",
// //       amount: req.body.amount,
// //       date: req.body.date,
// //       description: req.body.description,
// //     });

// //     return res.status(201).json(expense);
// //   } catch (error) {
// //     console.error(error);
// //     return res.status(400).json({ message: "Error creating expense", error });
// //   }
// // };



// // // READ ALL
// // export const getExpenses = async (_req: Request, res: Response) => {
// //   try {
// //     const expenses = await Expense.find();
// //     res.json(expenses);
// //   } catch (error) {
// //     res.status(400).json({message: "Error", error});
// //   }
// // };

// // // READ ONE
// // export const getExpenseById = async (req: Request, res: Response) => {
// //   try {
// //     const expense = await Expense.findById(req.params.id);
// //     if (!expense) return res.status(404).json({ message: "Record not found" });
// //     res.json(expense);
// //   } catch (error) {
// //     res.status(400).json({message: "Error", error});
// //   }
// // };

// // // UPDATE
// // export const updateExpense = async (req: Request, res: Response) => {
// //   try {
// //     const updated = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
// //     if (!updated) return res.status(404).json({ message: "Expense not found" });
// //     res.json(updated);
// //   } catch (error) {
// //     res.status(400).json({message: "Error", error});
// //   }
// // };

// // // DELETE
// // export const deleteExpense = async (req: Request, res: Response) => {
// //   try {
// //     const deleted = await Expense.findByIdAndDelete(req.params.id);
// //     if (!deleted) return res.status(404).json({ message: "Expense not found" });
// //   } catch (error) {
// //     res.status(400).json({message: "Error", error});
// //   }
// // };



// // // Get /api/order/:orderId/expenses

// // export const getExpensesForOrder = async (req: Request, res: Response, next: NextFunction) => {
// //   try {
// //     const expenses = await Expense.find({ order: req.params.orderId })
// //     return res.json(expenses);

// //   } catch (error) {
// //     next(error);
// //   }
// // };

// // // POST /api/order/:orderId/expense
// // // controllers/expenseController.ts
// // import mongoose from "mongoose";

// // export const addExpenseForOrder = async (req: Request, res: Response, next: NextFunction) => {
// //   try {
// //     const { orderId } = req.params as { orderId: string };

// //     // Optional but helpful while testing
// //     if (!mongoose.Types.ObjectId.isValid(orderId)) {
// //       return res.status(400).json({ message: "Invalid orderId" });
// //     }

// //     const order = await Order.findById(orderId);
// //     if (!order) {
// //       return res.status(404).json({ message: "Order not found" });
// //     }

// //     const expense = await Expense.create({
// //       order: order._id,
// //       driver: order.driver,
// //       category: req.body.category,
// //       amount: req.body.amount,
// //       date: req.body.date,
// //       description: req.body.description,
// //     });

// //     return res.status(201).json(expense);
// //   } catch (error) {
// //     next(error);
// //   }
// // };

// // // Patch /api/order/:orderId/expense/:expenseId
// // export const updateExpenseForOrder = async (req: Request, res: Response, next: NextFunction) => {
// //   try {
// //     const updated = await Expense.findOneAndUpdate(
// //       { _id: req.params.expenseId, order: req.params.orderId},
// //       {
// //         category: req.body.category,
// //         amount: req.body.amount,
// //         date: req.body.date,
// //         description: req.body.description,
// //       },
// //       { new: true }
// //     );
// //     if (!updated) return res.status(404).json({ message: "Expense not found for this order" });
// //     return res.json(updated);

// //   } catch (error) {
// //     next(error);
// //   }
// // };

// // //DELETE /api/order/:orderId/expense/:expenseId
// // export const deleteExpenseForOrder = async (req: Request, res: Response, next: NextFunction) => {
// //   try {
// //     const deleted = await Expense.findOneAndDelete({
// //       _id: req.params.expenseId,
// //       order: req.params.orderId,
// //     });
// //     if (!deleted) return res.status(404).json({ message: "Expense not found for this order"});
// //     return res.json({ message: "Expense deleted successfully", success: true})
// //     }
// //     catch (error) {
// //       next(error);
// //   }
// // };