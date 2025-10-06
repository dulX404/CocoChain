import type { Request, Response } from 'express';
import Expense from '../models/Expense.js';
import mongoose from 'mongoose';

// Get all submitted expenses (for operations manager)
export const getAllSubmittedExpenses = async (req: Request, res: Response) => {
  try {
    const expenses = await Expense.find({ 
      submittedAt: { $exists: true } 
    })
      .populate('driver', 'name email phone')
      .populate({
        path: 'order',
        select: 'status payment quantity',
        populate: {
          path: 'listingId',
          select: 'title productName price pricePerKg'
        }
      })
      .sort({ submittedAt: -1 });

    res.json(expenses);
  } catch (error: any) {
    console.error('Error fetching submitted expenses:', error);
    res.status(500).json({ 
      message: 'Error fetching expenses',
      error: error.message 
    });
  }
};

// Get expenses for a specific order
export const getExpensesByOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid("orderId")) { //Made orderId string Original -> orderId
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const expenses = await Expense.find({ order: orderId })
      .populate('driver', 'name email phone')
      .sort({ createdAt: -1 });

    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.json({ 
      expenses, 
      total,
      count: expenses.length 
    });
  } catch (error: any) {
    console.error('Error fetching order expenses:', error);
    res.status(500).json({ 
      message: 'Error fetching order expenses',
      error: error.message 
    });
  }
};

// Approve expense
export const approveExpense = async (req: Request, res: Response) => {
  try {
    const { expenseId } = req.params;
    const managerId = res.locals.jwtData?.id;

    if (!managerId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!mongoose.Types.ObjectId.isValid("expenseId")) { // Made expenseID string -> original : expenseId
      return res.status(400).json({ message: 'Invalid expense ID' });
    }

    const expense = await Expense.findByIdAndUpdate(
      expenseId,
      {
        status: 'approved',
        reviewedAt: new Date(),
        reviewedBy: new mongoose.Types.ObjectId(managerId)
      },
      { new: true }
    ).populate('driver', 'name email');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ 
      message: 'Expense approved successfully',
      expense 
    });
  } catch (error: any) {
    console.error('Error approving expense:', error);
    res.status(500).json({ 
      message: 'Error approving expense',
      error: error.message 
    });
  }
};

// Reject expense
export const rejectExpense = async (req: Request, res: Response) => {
  try {
    const { expenseId } = req.params;
    const managerId = res.locals.jwtData?.id;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid("expenseId")) { ////Made expenseID string original -> expenseId
      return res.status(400).json({ message: 'Invalid expense ID' });
    }

    const expense = await Expense.findById(expenseId);
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    expense.status = 'rejected';
    expense.reviewedAt = new Date();
    expense.reviewedBy = managerId as any;
    
    if (reason) {
      expense.description = `${expense.description || ''} [Rejected: ${reason}]`;
    }
    
    await expense.save();

    const populatedExpense = await Expense.findById(expense._id)
      .populate('driver', 'name email');

    res.json({ 
      message: 'Expense rejected',
      expense: populatedExpense 
    });
  } catch (error: any) {
    console.error('Error rejecting expense:', error);
    res.status(500).json({ 
      message: 'Error rejecting expense',
      error: error.message 
    });
  }
};

// Get expense statistics
export const getExpenseStats = async (req: Request, res: Response) => {
  try {
    const [totalPending, totalApproved, totalRejected] = await Promise.all([
      Expense.aggregate([
        { $match: { status: 'pending', submittedAt: { $exists: true } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Expense.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Expense.aggregate([
        { $match: { status: 'rejected' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ])
    ]);

    res.json({
      pending: {
        total: totalPending[0]?.total || 0,
        count: totalPending[0]?.count || 0
      },
      approved: {
        total: totalApproved[0]?.total || 0,
        count: totalApproved[0]?.count || 0
      },
      rejected: {
        total: totalRejected[0]?.total || 0,
        count: totalRejected[0]?.count || 0
      }
    });
  } catch (error: any) {
    console.error('Error fetching expense stats:', error);
    res.status(500).json({ 
      message: 'Error fetching statistics',
      error: error.message 
    });
  }
};