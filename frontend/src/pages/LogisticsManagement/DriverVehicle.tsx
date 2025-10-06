import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DriverLayout from '../../components/DriverLayout';
import {
  Truck, Calendar, Gauge, Wrench, AlertTriangle, 
  CheckCircle, Loader, FileText
} from 'lucide-react';

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  capacityKg: number;
  status: string;
  serviceRecords?: Array<{
    date: string;
    description: string;
    mileage: number;
    serviceCenter: string;
    nextServiceDue?: string;
  }>;
}

interface VehicleData {
  hasVehicle: boolean;
  vehicle?: Vehicle;
  message?: string;
}

const user = localStorage.getItem("user");
const token = user ? JSON.parse(user).token : null;

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: { Authorization: token ? `Bearer ${token}` : '' }
});

const DriverVehicle: React.FC = () => {
  const [vehicleData, setVehicleData] = useState<VehicleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicleInfo();
  }, []);

  const fetchVehicleInfo = async () => {
    setLoading(true);
    try {
      const response = await api.get('/driver-delivery/current');
      
      if (response.data.hasDelivery && response.data.vehicle) {
        setVehicleData({
          hasVehicle: true,
          vehicle: response.data.vehicle
        });
      } else {
        setVehicleData({
          hasVehicle: false,
          message: 'No vehicle assigned. You will be assigned a vehicle with your next delivery.'
        });
      }
    } catch (err) {
      console.error('Error fetching vehicle:', err);
      setVehicleData({
        hasVehicle: false,
        message: 'Failed to load vehicle information'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      available: 'bg-green-100 text-green-700',
      in_service: 'bg-blue-100 text-blue-700',
      out_of_service: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'available') return <CheckCircle className="h-5 w-5" />;
    if (status === 'out_of_service') return <AlertTriangle className="h-5 w-5" />;
    return <Truck className="h-5 w-5" />;
  };

  if (loading) {
    return (
      <DriverLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading vehicle information...</p>
        </div>
      </DriverLayout>
    );
  }

  if (!vehicleData?.hasVehicle) {
    return (
      <DriverLayout>
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
              <Truck className="h-12 w-12 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Vehicle Assigned</h2>
            <p className="text-gray-600">
              {vehicleData?.message || 'You will be assigned a vehicle with your next delivery.'}
            </p>
          </div>
        </div>
      </DriverLayout>
    );
  }

  const vehicle = vehicleData.vehicle!;
  const latestService = vehicle.serviceRecords?.[0];

  return (
    <DriverLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Truck className="h-8 w-8" />
                My Vehicle
              </h1>
              <p className="mt-1 text-green-100">View your assigned vehicle details</p>
            </div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${getStatusColor(vehicle.status)} bg-white/20 backdrop-blur-sm`}>
              {getStatusIcon(vehicle.status)}
              <span className="font-semibold capitalize text-white">
                {vehicle.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Vehicle Details */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-bold mb-6">Vehicle Information</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Make & Model</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {vehicle.make} {vehicle.model}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 mb-1">License Plate</p>
                  <p className="text-lg font-mono font-semibold text-gray-900">
                    {vehicle.licensePlate}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Year</p>
                  <p className="text-lg font-semibold text-gray-900">{vehicle.year}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Capacity</p>
                  <div className="flex items-center gap-2">
                    <Gauge className="h-5 w-5 text-blue-600" />
                    <p className="text-lg font-semibold text-gray-900">
                      {(vehicle.capacityKg / 1000).toFixed(1)} Tons
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Vehicle ID</p>
                  <p className="text-sm font-mono text-gray-600">
                    {vehicle._id.slice(-8)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Wrench className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900">Maintenance</h3>
              </div>
              
              {latestService ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500">Last Service</p>
                    <p className="font-medium text-gray-900">
                      {new Date(latestService.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Service Center</p>
                    <p className="font-medium text-gray-900">
                      {latestService.serviceCenter}
                    </p>
                  </div>
                  {latestService.nextServiceDue && (
                    <div>
                      <p className="text-xs text-gray-500">Next Service Due</p>
                      <p className="font-medium text-orange-600">
                        {new Date(latestService.nextServiceDue).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No service records available</p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Note:</p>
                  <p>Vehicle maintenance is managed by Operations. Report any issues immediately.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service History */}
        {vehicle.serviceRecords && vehicle.serviceRecords.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">Service History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Date
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mileage</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service Center</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {vehicle.serviceRecords.map((record, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {record.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {record.mileage.toLocaleString()} km
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {record.serviceCenter}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DriverLayout>
  );
};

export default DriverVehicle;