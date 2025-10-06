import { Router } from 'express';
import { 
  getUnassignedOrders,
  getAllOrdersWithDrivers,
  getAvailableDrivers,
  getAvailableVehicles,
  getOrderById,
  assignDriverToOrder,
  unassignDriverFromOrder 
} from '../controllers/orderAssignmentController.js';

const router = Router();

// Get routes
router.get('/unassigned', getUnassignedOrders);
router.get('/all-with-drivers', getAllOrdersWithDrivers);
router.get('/available-drivers', getAvailableDrivers);
router.get('/available-vehicles', getAvailableVehicles);  // ADD THIS LINE
router.get('/:id', getOrderById);

// Post routes
router.post('/assign', assignDriverToOrder);
router.post('/unassign', unassignDriverFromOrder);

export default router;