import type { Request, Response } from 'express';
import Order from '../models/Order.js';
import DriverProfile from '../models/DriverProfile.js';
import Vehicle from '../models/Vehicle.js';
import Delivery from '../models/Deliveries.js';
import Expense from '../models/Expense.js';

// Get current delivery for logged-in driver
export const getCurrentDelivery = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const driver = await DriverProfile.findOne({ userId })
      .populate('userId', 'name email phone')
      .populate('currentVehicleId')
      .populate({
        path: 'currentOrderId',
        populate: {
          path: 'listingId',
          select: 'title price productName pricePerKg farmLocation'
        }
      });

    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    if (!driver.currentOrderId) {
      return res.json({ 
        hasDelivery: false,
        message: 'No active delivery assigned'
      });
    }

    // Fix: Handle both ObjectId and populated object
    const currentOrder = driver.currentOrderId as any;
    const orderId = currentOrder._id || currentOrder;

    const delivery = await Delivery.findOne({ 
      orderId: orderId.toString()
    });

    res.json({
      hasDelivery: true,
      driver: {
        name: (driver.userId as any).name,
        phone: (driver.userId as any).phone,
        licenseNumber: driver.licenseNumber
      },
      order: driver.currentOrderId,
      vehicle: driver.currentVehicleId,
      delivery: delivery
    });

  } catch (error: any) {
    console.error('Error fetching current delivery:', error);
    res.status(500).json({ 
      message: 'Error fetching delivery',
      error: error.message 
    });
  }
};

// Complete delivery - unassign driver, release vehicle, submit expenses
export const completeDelivery = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.jwtData?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const driver = await DriverProfile.findOne({ userId });
    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    if (!driver.currentOrderId) {
      return res.status(400).json({ message: 'No active delivery to complete' });
    }

    const orderId = driver.currentOrderId;
    const vehicleId = driver.currentVehicleId;

    // Update order status
    const order = await Order.findById(orderId);
    if (order) {
      order.status = 'delivered';
      order.driver = null as any;
      await order.save();
    }

    // Update delivery status
    const delivery = await Delivery.findOne({ orderId });
    if (delivery) {
      delivery.status = 'delivered';
      await delivery.save();
    }

    // Submit all expenses for this order
    await Expense.updateMany(
      { order: orderId, status: 'pending' },
      { 
        submittedAt: new Date()
      }
    );

    // Update driver metrics
    driver.completedDeliveries += 1;
    driver.totalDeliveries += 1;
    driver.currentOrderId = null as any;
    driver.currentVehicleId = null as any;
    driver.availability = 'available';
    
    driver.onTimeDeliveryPercentage = 
      (driver.completedDeliveries / driver.totalDeliveries) * 100;
    
    await driver.save();

    // Release vehicle
    if (vehicleId) {
      const vehicle = await Vehicle.findById(vehicleId);
      if (vehicle) {
        vehicle.status = 'available';
        vehicle.currentDriver = null as any;
        vehicle.driverAssignedDate = null as any;
        await vehicle.save();
      }
    }

    res.json({ 
      message: 'Delivery completed successfully and expenses submitted',
      completedDeliveries: driver.completedDeliveries,
      isAvailable: true
    });

  } catch (error: any) {
    console.error('Error completing delivery:', error);
    res.status(500).json({ 
      message: 'Error completing delivery',
      error: error.message 
    });
  }
};