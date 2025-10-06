import { Router } from 'express';
import { 
  getAllSubmittedExpenses, 
  getExpensesByOrder,
  approveExpense,
  rejectExpense,
  getExpenseStats
} from '../controllers/managerExpenseController.js';
import { verifyToken } from '../middleware/token-manager.js';

const router = Router();

router.get('/submitted', verifyToken, getAllSubmittedExpenses);
router.get('/stats', verifyToken, getExpenseStats);
router.get('/order/:orderId', verifyToken, getExpensesByOrder);
router.patch('/:expenseId/approve', verifyToken, approveExpense);
router.patch('/:expenseId/reject', verifyToken, rejectExpense);

export default router;