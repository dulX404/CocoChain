import type { Request, Response } from 'express';
import Order from '../models/Order.js'
import DriverProfile from '../models/DriverProfile.js';
import Vehicle from '../models/Vehicle.js';

// Get unassigned orders (payment approved, no driver)
export const getUnassignedOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({
      payment: 'approved',
      $or: [
        { driver: null },
        { driver: { $exists: false } }
      ]
    })
    .populate('listingId')
    .sort({ createdAt: -1 });

    console.log(`✅ Found ${orders.length} unassigned orders`);
    
    res.json(orders);
  } catch (error: any) {
    console.error('❌ Error fetching unassigned orders:', error);
    res.status(500).json({ 
      message: 'Error fetching unassigned orders',
      error: error.message 
    });
  }
};

// Get all orders with driver info
export const getAllOrdersWithDrivers = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({})
      .populate('listingId')
      .populate({
        path: 'driver',
        populate: { path: 'userId', select: 'name phone email' }
      })
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error: any) {
    console.error('❌ Error fetching all orders:', error);
    res.status(500).json({ 
      message: 'Error fetching orders',
      error: error.message 
    });
  }
};

// Get available drivers
export const getAvailableDrivers = async (req: Request, res: Response) => {
  try {
    const drivers = await DriverProfile.find({
      status: 'active',
      availability: 'available'
    })
    .populate('userId', 'name email phone')
    .sort({ averageRating: -1 });

    console.log(`✅ Found ${drivers.length} available drivers`);
    
    res.json(drivers);
  } catch (error: any) {
    console.error('❌ Error fetching drivers:', error);
    res.status(500).json({ 
      message: 'Error fetching available drivers',
      error: error.message 
    });
  }
};

// Get available vehicles
export const getAvailableVehicles = async (req: Request, res: Response) => {
  try {
    const vehicles = await Vehicle.find({
      status: 'available'
    }).sort({ capacityKg: -1 });

    console.log(`✅ Found ${vehicles.length} available vehicles`);
    
    res.json(vehicles);
  } catch (error: any) {
    console.error('❌ Error fetching vehicles:', error);
    res.status(500).json({ 
      message: 'Error fetching available vehicles',
      error: error.message 
    });
  }
};

// Get single order by ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const order = await Order.findById(id)
      .populate('listingId')
      .populate({
        path: 'driver',
        populate: { path: 'userId', select: 'name phone email' }
      });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error: any) {
    console.error('❌ Error fetching order:', error);
    res.status(500).json({ 
      message: 'Error fetching order',
      error: error.message 
    });
  }
};

// Assign driver and vehicle to order
export const assignDriverToOrder = async (req: Request, res: Response) => {
  try {
    const { orderId, driverProfileId, vehicleId } = req.body;

    if (!orderId || !driverProfileId) {
      return res.status(400).json({ 
        message: 'Order ID and Driver Profile ID are required' 
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.driver) {
      return res.status(400).json({ message: 'Order already has a driver assigned' });
    }

    const driver = await DriverProfile.findById(driverProfileId).populate('userId');
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (driver.availability !== 'available') {
      return res.status(400).json({ 
        message: `Driver is not available (status: ${driver.availability})` 
      });
    }

    let vehicle = null;
    if (vehicleId) {
      vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: 'Vehicle not found' });
      }
      if (vehicle.status !== 'available') {
        return res.status(400).json({ 
          message: `Vehicle is not available (status: ${vehicle.status})` 
        });
      }
    }

    // Update order - just assign the ID directly
    order.driver = driverProfileId as any;
    order.status = 'in_transit';
    await order.save();

    // Update driver
    driver.currentOrderId = orderId as any;
    driver.availability = 'on_duty';
    if (vehicleId) {
      driver.currentVehicleId = vehicleId as any;
    }
    await driver.save();

    // Update vehicle if provided
    if (vehicle && driver.userId) {
      vehicle.status = 'in_service';
      const userIdValue = (driver.userId as any)._id || driver.userId;
      vehicle.currentDriver = userIdValue;
      vehicle.driverAssignedDate = new Date();
      await vehicle.save();
    }

    const driverName = (driver.userId as any)?.name || 'Unknown';
    console.log(`✅ Assigned driver ${driverName} to order ${orderId}`);

    res.json({ 
      message: 'Driver assigned successfully',
      order: await Order.findById(orderId)
        .populate('listingId')
        .populate({
          path: 'driver',
          populate: { path: 'userId', select: 'name phone email' }
        })
    });

  } catch (error: any) {
    console.error('❌ Error assigning driver:', error);
    res.status(500).json({ 
      message: 'Error assigning driver to order',
      error: error.message 
    });
  }
};

// Unassign driver from order
export const unassignDriverFromOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!order.driver) {
      return res.status(400).json({ message: 'Order has no driver assigned' });
    }

    const driverProfileId = order.driver;
    const driver = await DriverProfile.findById(driverProfileId);
    
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    let vehicle = null;
    if (driver.currentVehicleId) {
      vehicle = await Vehicle.findById(driver.currentVehicleId);
    }

    // Clear order driver
    order.driver = null as any;
    order.status = 'pending';
    await order.save();

    // Clear driver assignment
    driver.currentOrderId = null as any;
    driver.availability = 'available';
    driver.currentVehicleId = null as any;
    await driver.save();

    // Clear vehicle assignment
    if (vehicle) {
      vehicle.status = 'available';
      vehicle.currentDriver = null as any;
      vehicle.driverAssignedDate = null as any;
      await vehicle.save();
    }

    console.log(`✅ Unassigned driver from order ${orderId}`);

    res.json({ 
      message: 'Driver unassigned successfully',
      order: await Order.findById(orderId).populate('listingId')
    });

  } catch (error: any) {
    console.error('❌ Error unassigning driver:', error);
    res.status(500).json({ 
      message: 'Error unassigning driver from order',
      error: error.message 
    });
  }
};