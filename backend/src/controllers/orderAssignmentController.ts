// import type { Request, Response } from 'express';
// import Order from '../models/Order.js';
// import DriverProfile from '../models/DriverProfile.js';
// import Vehicle from '../models/Vehicle.js';

// // Get unassigned orders
// export const getUnassignedOrders = async (req: Request, res: Response) => {
//   try {
//     const orders = await Order.find({ 
//       driver: null, 
//       payment: 'approved',
//       status: 'pending' 
//     }).populate('listingId');
//     res.json(orders);
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };

// // Get available drivers (for assignment dropdown)
// export const getAvailableDrivers = async (req: Request, res: Response) => {
//   try {
//     const drivers = await DriverProfile.find({ 
//       status: 'active',
//       availability: 'available',
//       currentOrderId: null 
//     }).populate('userId', 'name email phone');
//     res.json(drivers);
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };

// // Manually assign driver to order
// export const assignDriverToOrder = async (req: Request, res: Response) => {
//   try {
//     const { orderId, driverProfileId, vehicleId } = req.body;
    
//     const order = await Order.findById(orderId);
//     if (!order) return res.status(404).json({ message: 'Order not found' });
    
//     const driver = await DriverProfile.findById(driverProfileId);
//     if (!driver) return res.status(404).json({ message: 'Driver not found' });
    
//     // Update order
//     order.driver = driverProfileId;
//     order.status = 'in_transit';
//     await order.save();
    
//     // Update driver
//     driver.currentOrderId = orderId;
//     driver.availability = 'on_duty';
//     if (vehicleId) {
//       driver.currentVehicleId = vehicleId;
//       // Update vehicle status
//       await Vehicle.findByIdAndUpdate(vehicleId, { 
//         status: 'in_use',
//         currentDriver: driver.userId 
//       });
//     }
//     await driver.save();
    
//     res.json({ message: 'Driver assigned successfully', order, driver });
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };

// // Unassign driver from order
// export const unassignDriverFromOrder = async (req: Request, res: Response) => {
//   try {
//     const { orderId } = req.body;
    
//     const order = await Order.findById(orderId);
//     if (!order) return res.status(404).json({ message: 'Order not found' });
    
//     if (order.driver) {
//       const driver = await DriverProfile.findById(order.driver);
//       if (driver) {
//         driver.currentOrderId = null;
//         driver.availability = 'available';
//         if (driver.currentVehicleId) {
//           await Vehicle.findByIdAndUpdate(driver.currentVehicleId, { 
//             status: 'available',
//             currentDriver: null 
//           });
//           driver.currentVehicleId = null;
//         }
//         await driver.save();
//       }
//     }
    
//     order.driver = null;
//     order.status = 'pending';
//     await order.save();
    
//     res.json({ message: 'Driver unassigned successfully', order });
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };