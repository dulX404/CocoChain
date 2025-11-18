import { Router } from 'express';
import {
  getMyExpenses,
  addExpense,
  deleteMyExpense
} from '../controllers/driverExpenseController.js'; // ✅ CORRECT CONTROLLER
import { verifyToken } from '../middleware/token-manager.js';

const router = Router();

router.get('/my-expenses', verifyToken, getMyExpenses);
router.post('/add', verifyToken, addExpense);
router.delete('/:expenseId', verifyToken, deleteMyExpense);

export default router;