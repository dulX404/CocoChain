import type { Request, Response } from 'express';
import Expense from '../models/Expense.js';
import DriverProfile from '../models/DriverProfile.js';
import Order from '../models/Order.js';

// Get expenses for driver's current order
export const getMyExpenses = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;

    const driver = await DriverProfile.findOne({ userId });
    if (!driver || !driver.currentOrderId) {
      return res.json({
        expenses: [],
        hasActiveOrder: false,
        total: 0,          // ADD THIS
        count: 0           // ADD THIS
      });
    }

    const expenses = await Expense.find({
      driver: userId,
      order: driver.currentOrderId
    }).sort({ createdAt: -1 });

    // ADD THESE 2 LINES:
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const count = expenses.length;

    res.json({
      expenses,
      hasActiveOrder: true,
      orderId: driver.currentOrderId,
      total,    // ADD THIS
      count     // ADD THIS
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
// Add expense to current delivery
export const addExpense = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;
    const { category, amount, date, description } = req.body;

    const driver = await DriverProfile.findOne({ userId });
    if (!driver || !driver.currentOrderId) {
      return res.status(400).json({
        message: 'No active delivery. You can only add expenses during an active delivery.'
      });
    }

    const expense = await Expense.create({
      driver: userId,
      order: driver.currentOrderId,
      category,
      amount,
      date,
      description,
      status: 'pending'
    });

    res.status(201).json(expense);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Delete expense (only if still in current delivery)
export const deleteMyExpense = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;
    const { expenseId } = req.params;

    const driver = await DriverProfile.findOne({ userId });
    if (!driver || !driver.currentOrderId) {
      return res.status(400).json({ message: 'No active delivery' });
    }

    const expense = await Expense.findOneAndDelete({
      _id: expenseId,
      driver: userId,
      order: driver.currentOrderId,
      status: 'pending' // Can only delete pending expenses
    });

    if (!expense) {
      return res.status(404).json({
        message: 'Expense not found or already submitted'
      });
    }

    res.json({ message: 'Expense deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Submit expenses when completing delivery (called automatically)
export const submitExpenses = async (orderId: string) => {
  try {
    await Expense.updateMany(
      { order: orderId, status: 'pending' },
      {
        status: 'pending', // Keep as pending for manager review
        submittedAt: new Date()
      }
    );
  } catch (error) {
    console.error('Error submitting expenses:', error);
  }
};