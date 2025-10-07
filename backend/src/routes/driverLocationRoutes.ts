import { Router } from 'express';
import { updateDriverLocation, getAllActiveDeliveries } from '../controllers/driverLocationsController.js'
import { verifyToken } from '../middleware/token-manager.js';

const router = Router();

router.post('/update', verifyToken, updateDriverLocation);
router.get('/active-deliveries', verifyToken, getAllActiveDeliveries);

export default router;