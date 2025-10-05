import { Router } from 'express';
import {
  createDriverProfile,
  getAllDriverProfiles,
  getDriverProfileById,
  getDriverProfileByUserId,
  getUsersWithoutDriverProfile,
  updateDriverProfile,
  deleteDriverProfile,
  updateDriverMetrics
} from '../controllers/driverProfileController.js';

const router = Router();

// Main CRUD routes
router.post('/', createDriverProfile);
router.get('/', getAllDriverProfiles);
router.get('/available-users', getUsersWithoutDriverProfile);
router.get('/user/:userId', getDriverProfileByUserId);
router.get('/:id', getDriverProfileById);
router.put('/:id', updateDriverProfile);
router.delete('/:id', deleteDriverProfile);

// Performance metrics
router.put('/:driverId/metrics', updateDriverMetrics);

export default router;