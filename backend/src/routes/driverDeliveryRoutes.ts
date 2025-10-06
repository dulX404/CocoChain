import { Router } from 'express';
import { getCurrentDelivery, completeDelivery } from '../controllers/driverDeliveryController.js';
import { verifyToken } from '../middleware/token-manager.js'

const router = Router();

// Protected routes - requires authentication
router.get('/current', verifyToken, getCurrentDelivery);
router.post('/complete', verifyToken, completeDelivery);

export default router;