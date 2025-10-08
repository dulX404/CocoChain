import type { Request, Response } from 'express';
import DriverProfile from '../models/DriverProfile.js';
import Delivery from '../models/Deliveries.js';
import mongoose from 'mongoose';

// Driver updates their location
export const updateDriverLocation = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude required' });
    }

    const driver = await DriverProfile.findOneAndUpdate(
      { userId },
      {
        currentLocation: {
          lat,
          lng,
          lastUpdated: new Date()
        }
      },
      { new: true }
    );

    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json({ message: 'Location updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get all active deliveries with driver locations
export const getAllActiveDeliveries = async (req: Request, res: Response) => {
  try {
    // Find all drivers on duty
    const driversOnDuty = await DriverProfile.find({
      availability: 'on_duty',
      currentOrderId: { $ne: null }
    })
      .populate('userId', 'name phone')
      .populate('currentVehicleId', 'make model licensePlate')
      .populate({
        path: 'currentOrderId',
        populate: {
          path: 'listingId',
          select: 'title productName price pricePerKg'
        }
      });

    // Get delivery details for each order
    const activeDeliveries = await Promise.all(
      driversOnDuty.map(async (driver) => {

        if (!driver.currentOrderId) {
        return null;
    }

         console.log('Searching for delivery with orderId:', driver.currentOrderId.toString());
    console.log('Type of orderId:', typeof driver.currentOrderId);
    
    const delivery = await Delivery.findOne({
      orderId: (driver.currentOrderId as any)._id.toString() 
    });

    console.log('Found delivery:', delivery ? 'YES' : 'NO');
        return {
          driver: {
            id: driver._id,
            name: (driver.userId as any)?.name,
            phone: (driver.userId as any)?.phone,
            currentLocation: driver.currentLocation || undefined,
            licenseNumber: driver.licenseNumber
          },
          vehicle: driver.currentVehicleId,
          order: driver.currentOrderId,
          delivery: delivery
        };
      })
    ).then(results => results.filter(r => r !== null));;

    res.json(activeDeliveries);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};