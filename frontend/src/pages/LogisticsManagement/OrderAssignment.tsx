// src/pages/logistics/OrderAssignment.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  Package, User, Truck, MapPin, Calendar, DollarSign, CheckCircle,
  XCircle, Clock, ArrowRight, Search, Filter, X, Loader, AlertCircle
} from 'lucide-react';

interface Order {
  _id: string;
  buyerId: string;
  farmerId: string;
  listingId: {
    _id: string;
    title: string;
    price: number;
    farmLocation: string;
  };
  quantity: number;
  driver?: any;
  status: string;
  payment: string;
  createdAt: string;
}

interface Driver {
  _id: string;
  userId: { _id: string; name: string; email: string; phone: string; };
  licenseNumber: string;
  availability: string;
  currentVehicleId?: any;
  averageRating: number;
  completedDeliveries: number;
}

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  licensePlate: string;
  capacityKg: number;
  status: string;
}

const api = axios.create({ baseURL: 'http://localhost:5001/api' });

const OrderAssignment: React.FC = () => {
  const [unassignedOrders, setUnassignedOrders] = useState<Order[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, driversRes, vehiclesRes] = await Promise.all([
        api.get<Order[]>('/order-assignment/unassigned'),
        api.get<Driver[]>('/order-assignment/available-drivers'),
        api.get<Vehicle[]>('/order-assignment/available-vehicles')
      ]);
      setUnassignedOrders(ordersRes.data);
      setAvailableDrivers(driversRes.data);
      setAvailableVehicles(vehiclesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedOrder || !selectedDriver) {
      alert('Please select both order and driver');
      return;
    }

    setAssigning(true);
    try {
      await api.post('/order-assignment/assign', {
        orderId: selectedOrder._id,
        driverProfileId: selectedDriver,
        vehicleId: selectedVehicle || null
      });
      alert('Driver assigned successfully!');
      setSelectedOrder(null);
      setSelectedDriver('');
      setSelectedVehicle('');
      fetchData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to assign driver');
    } finally {
      setAssigning(false);
    }
  };

  const filteredOrders = unassignedOrders.filter(order =>
    order.listingId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Package className="h-8 w-8 text-green-600" />
                Order Assignment
              </h1>
              <p className="text-gray-600 mt-1">Assign drivers and vehicles to approved orders</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{unassignedOrders.length}</p>
                <p className="text-sm text-gray-600">Unassigned</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{availableDrivers.length}</p>
                <p className="text-sm text-gray-600">Available Drivers</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600">{availableVehicles.length}</p>
                <p className="text-sm text-gray-600">Available Vehicles</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders by title or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Unassigned Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-xl font-bold mb-4">Unassigned Orders</h2>
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No unassigned orders</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map(order => (
                    <div
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedOrder?._id === order._id
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{order.listingId?.title || 'N/A'}</h3>
                          <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Package className="h-4 w-4" />
                              <span>Qty: {order.quantity}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                              <span>Rs. {((order.listingId?.price || 0) * order.quantity).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span>{order.listingId?.farmLocation || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        {selectedOrder?._id === order._id && (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Assignment Panel */}
          <div className="space-y-6">
            {selectedOrder ? (
              <>
                {/* Selected Order Info */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                  <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Selected Order
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-green-800"><strong>Product:</strong> {selectedOrder.listingId?.title}</p>
                    <p className="text-green-800"><strong>Quantity:</strong> {selectedOrder.quantity}</p>
                    <p className="text-green-800"><strong>Location:</strong> {selectedOrder.listingId?.farmLocation}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedOrder(null);
                      setSelectedDriver('');
                      setSelectedVehicle('');
                    }}
                    className="mt-4 text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                  >
                    <X className="h-4 w-4" />
                    Clear Selection
                  </button>
                </div>

                {/* Driver Selection */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    Select Driver *
                  </h3>
                  <select
                    value={selectedDriver}
                    onChange={(e) => setSelectedDriver(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  >
                    <option value="">Choose driver...</option>
                    {availableDrivers.map(driver => (
                      <option key={driver._id} value={driver._id}>
                        {driver.userId?.name} - {driver.licenseNumber} ({driver.completedDeliveries} deliveries, ⭐{driver.averageRating.toFixed(1)})
                      </option>
                    ))}
                  </select>
                  {availableDrivers.length === 0 && (
                    <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      No available drivers
                    </p>
                  )}
                </div>

                {/* Vehicle Selection */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-purple-600" />
                    Select Vehicle (Optional)
                  </h3>
                  <select
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  >
                    <option value="">No vehicle / Driver has own</option>
                    {availableVehicles.map(vehicle => (
                      <option key={vehicle._id} value={vehicle._id}>
                        {vehicle.make} {vehicle.model} ({vehicle.licensePlate}) - {(vehicle.capacityKg / 1000).toFixed(1)}T
                      </option>
                    ))}
                  </select>
                </div>

                {/* Assign Button */}
                <button
                  onClick={handleAssign}
                  disabled={!selectedDriver || assigning}
                  className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {assigning ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <ArrowRight className="h-5 w-5" />
                      Assign to Order
                    </>
                  )}
                </button>
              </>
            ) : (
              <div className="bg-gray-50 rounded-xl p-12 text-center border border-gray-200">
                <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium">Select an order to assign driver</p>
                <p className="text-sm text-gray-500 mt-2">Click on any order from the list</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </OperationsManagerLayout>
  );
};

export default OrderAssignment;