import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DriverLayout from '../../components/DriverLayout';
import {
  Package, MapPin, Navigation, Clock, DollarSign, Truck, User,
  CheckCircle, Phone, Calendar, ArrowRight, Loader, AlertCircle
} from 'lucide-react';

interface DeliveryData {
  hasDelivery: boolean;
  driver?: {
    name: string;
    phone: string;
    licenseNumber: string;
  };
  order?: any;
  vehicle?: any;
  delivery?: {
    pickup: { lat: number; lng: number; location: string };
    dropoff: { lat: number; lng: number; location: string };
    distance: number;
    fee: number;
    status: string;
    eta?: string;
  };
  message?: string;
}

// Get token from user object in localStorage
const user = localStorage.getItem("user");
const token = user ? JSON.parse(user).token : null;

const api = axios.create({ 
  baseURL: 'http://localhost:5001/api',
  headers: {
    Authorization: token ? `Bearer ${token}` : ''
  }
});

const DriverDeliveries: React.FC = () => {
  const [deliveryData, setDeliveryData] = useState<DeliveryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    fetchCurrentDelivery();
  }, []);

  const fetchCurrentDelivery = async () => {
    setLoading(true);
    try {
      const response = await api.get<DeliveryData>('/driver-delivery/current');
      setDeliveryData(response.data);
    } catch (err) {
      console.error('Error fetching delivery:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!window.confirm('Are you sure you want to mark this delivery as completed?')) {
      return;
    }

    setCompleting(true);
    try {
      await api.post('/driver-delivery/complete');
      alert('Delivery completed successfully!');
      fetchCurrentDelivery(); // Refresh
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to complete delivery');
    } finally {
      setCompleting(false);
    }
  };

  // Helper functions
  const getListingTitle = (listing: any): string => {
    if (!listing) return 'Unknown Product';
    return listing.title || listing.productName || 'N/A';
  };

  const getListingPrice = (listing: any): number => {
    if (!listing) return 0;
    return listing.price || listing.pricePerKg || 0;
  };

  const getListingLocation = (listing: any): string => {
    if (!listing) return 'Unknown Location';
    return listing.farmLocation || listing.location || 'N/A';
  };

  if (loading) {
    return (
      <DriverLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading delivery information...</p>
        </div>
      </DriverLayout>
    );
  }

  // No active delivery
  if (!deliveryData?.hasDelivery) {
    return (
      <DriverLayout>
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
              <Package className="h-12 w-12 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Delivery</h2>
            <p className="text-gray-600 mb-6">
              {deliveryData?.message || 'You currently have no assigned deliveries. Check back later or contact operations.'}
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-700 rounded-lg">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">You're available for new assignments</span>
            </div>
          </div>
        </div>
      </DriverLayout>
    );
  }

  const { driver, order, vehicle, delivery } = deliveryData;

  return (
    <DriverLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Package className="h-8 w-8" />
                Current Delivery
              </h1>
              <p className="mt-1 text-blue-100">Manage your active delivery assignment</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <div className="h-3 w-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="font-semibold">Active Delivery</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Delivery Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Details */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Package className="h-6 w-6 text-blue-600" />
                Order Details
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Product</p>
                    <p className="font-semibold text-gray-900">{getListingTitle(order?.listingId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Quantity</p>
                    <p className="font-semibold text-gray-900">{order?.quantity} units</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Value</p>
                    <p className="font-semibold text-gray-900">
                      Rs. {((order?.quantity || 0) * getListingPrice(order?.listingId)).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Order ID</p>
                    <p className="font-mono text-sm text-gray-900">{order?._id?.slice(-8)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                      {order?.status || 'In Transit'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment</p>
                    <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                      {order?.payment || 'Approved'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Route Information */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Navigation className="h-6 w-6 text-blue-600" />
                Route Information
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">Pickup Location</p>
                    <p className="text-gray-900">{delivery?.pickup?.location || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <ArrowRight className="h-6 w-6 text-gray-400" />
                </div>

                <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">Dropoff Location</p>
                    <p className="text-gray-900">{delivery?.dropoff?.location || getListingLocation(order?.listingId)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-500">Distance</p>
                      <p className="font-semibold">{delivery?.distance?.toFixed(1) || 'N/A'} km</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm text-gray-500">Delivery Fee</p>
                      <p className="font-semibold">Rs. {delivery?.fee?.toLocaleString() || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Driver Info */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Driver Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium">{driver?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    {driver?.phone || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">License</p>
                  <p className="font-medium">{driver?.licenseNumber || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Vehicle Info */}
            {vehicle && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Truck className="h-5 w-5 text-blue-600" />
                  Assigned Vehicle
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Vehicle</p>
                    <p className="font-medium">{vehicle.make} {vehicle.model}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">License Plate</p>
                    <p className="font-mono font-medium">{vehicle.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Capacity</p>
                    <p className="font-medium">{(vehicle.capacityKg / 1000).toFixed(1)}T</p>
                  </div>
                </div>
              </div>
            )}

            {/* Complete Delivery Button */}
            <button
              onClick={handleCompleteDelivery}
              disabled={completing}
              className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              {completing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5" />
                  Mark as Delivered
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 text-center">
              Clicking this will complete the delivery and make you available for new assignments
            </p>
          </div>
        </div>
      </div>
    </DriverLayout>
  );
};

export default DriverDeliveries;