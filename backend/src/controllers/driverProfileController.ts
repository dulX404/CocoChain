import type{ Request, Response } from 'express';
import DriverProfile, { IDriverProfile } from '../models/DriverProfile.js';
import User from '../models/userModel.js

// Create a new driver profile
export const createDriverProfile = async (req: Request, res: Response) => {
  try {
    // Check if user exists
    const user = await User.findById(req.body.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user role is driver
    if (user.role !== 'Driver') {
      return res.status(400).json({ message: 'User must have driver role' });
    }

    // Check if driver profile already exists
    const existingProfile = await DriverProfile.findOne({ userId: req.body.userId });
    if (existingProfile) {
      return res.status(400).json({ message: 'Driver profile already exists for this user' });
    }

    const driverProfile = new DriverProfile(req.body);
    const savedProfile = await driverProfile.save();
    
    // Populate user details
    const populatedProfile = await DriverProfile.findById(savedProfile._id).populate('userId', 'name email phone');
    
    res.status(201).json(populatedProfile);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Get all driver profiles with user details
export const getAllDriverProfiles = async (req: Request, res: Response) => {
  try {
    const { status, availability } = req.query;
    
    let filter: any = {};
    if (status) filter.status = status;
    if (availability) filter.availability = availability;

    const drivers = await DriverProfile.find(filter)
      .populate('userId', 'name email phone')
      .populate('currentVehicleId', 'make model licensePlate')
      .sort({ createdAt: -1 });
    
    res.json(drivers);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Get driver profile by ID
export const getDriverProfileById = async (req: Request, res: Response) => {
  try {
    const driver = await DriverProfile.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('currentVehicleId', 'make model licensePlate year capacityKg')
      .populate('currentOrderId');

    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json(driver);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Get driver profile by userId
export const getDriverProfileByUserId = async (req: Request, res: Response) => {
  try {
    const driver = await DriverProfile.findOne({ userId: req.params.userId })
      .populate('userId', 'name email phone')
      .populate('currentVehicleId', 'make model licensePlate')
      .populate('currentOrderId');

    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json(driver);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Get users without driver profiles (for creating new drivers)
export const getUsersWithoutDriverProfile = async (req: Request, res: Response) => {
  try {
    // Get all users with role 'driver'
    const driverUsers = await User.find({ role: 'driver' });
    
    // Get all driver profiles
    const driverProfiles = await DriverProfile.find({});
    
    // Get user IDs that already have profiles
    const userIdsWithProfiles = driverProfiles.map(profile => profile.userId.toString());
    
    // Filter users who don't have profiles
    const usersWithoutProfiles = driverUsers.filter(
      user => !userIdsWithProfiles.includes(user._id.toString())
    );
    
    res.json(usersWithoutProfiles);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Update driver profile
export const updateDriverProfile = async (req: Request, res: Response) => {
  try {
    const updatedProfile = await DriverProfile.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email phone')
      .populate('currentVehicleId', 'make model licensePlate');

    if (!updatedProfile) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json(updatedProfile);
  } catch (error: any) {
    res.status(400).json({ message: 'Error updating profile', error: error.message });
  }
};

// Delete driver profile
export const deleteDriverProfile = async (req: Request, res: Response) => {
  try {
    const deletedProfile = await DriverProfile.findByIdAndDelete(req.params.id);

    if (!deletedProfile) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json({ message: 'Driver profile deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Update driver performance metrics
export const updateDriverMetrics = async (req: Request, res: Response) => {
  try {
    const { driverId } = req.params;
    const { totalDeliveries, completedDeliveries, cancelledDeliveries, averageRating, onTimeDeliveryPercentage, totalDistanceDriven } = req.body;

    const driver = await DriverProfile.findById(driverId);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Update metrics
    if (totalDeliveries !== undefined) driver.totalDeliveries = totalDeliveries;
    if (completedDeliveries !== undefined) driver.completedDeliveries = completedDeliveries;
    if (cancelledDeliveries !== undefined) driver.cancelledDeliveries = cancelledDeliveries;
    if (averageRating !== undefined) driver.averageRating = averageRating;
    if (onTimeDeliveryPercentage !== undefined) driver.onTimeDeliveryPercentage = onTimeDeliveryPercentage;
    if (totalDistanceDriven !== undefined) driver.totalDistanceDriven = totalDistanceDriven;

    await driver.save();
    res.json(driver);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};