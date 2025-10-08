import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DriverLayout from '../../components/DriverLayout';
import {
  Package, Truck, DollarSign, MapPin, TrendingUp, Calendar,
  Clock, CheckCircle, Navigation, Award, Loader, AlertCircle
} from 'lucide-react';

interface DashboardStats {
  currentDelivery: any;
  todayExpenses: number;
  totalDeliveries: number;
  completedDeliveries: number;
  onTimePercentage: number;
  averageRating: number;
  vehicle: any;
  isLocationSharing: boolean;
}

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const apiCall = async (endpoint: string) => {
  const token = getToken();
  const response = await fetch(`http://localhost:5001/api${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) throw new Error('API request failed');
  return response.json();
};

const DriverDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all required data
      const [deliveryRes, expensesRes, profileRes] = await Promise.all([
        apiCall('/driver-delivery/current').catch(() => null),
        apiCall('/driver-expense/my-expenses').catch(() => ({ expenses: [] })),
        apiCall('/user/my-profile').catch(() => null)
      ]);

      // Check location sharing status
      const locationStatus = localStorage.getItem('locationSharing');
      const isSharing = locationStatus ? JSON.parse(locationStatus).isSharing : false;

      setStats({
        currentDelivery: deliveryRes,
        todayExpenses: expensesRes.totalExpenses || 0,
        totalDeliveries: profileRes?.data?.driverProfile?.totalDeliveries || 0,
        completedDeliveries: profileRes?.data?.driverProfile?.completedDeliveries || 0,
        onTimePercentage: profileRes?.data?.driverProfile?.onTimeDeliveryPercentage || 0,
        averageRating: profileRes?.data?.driverProfile?.averageRating || 0,
        vehicle: deliveryRes?.vehicle || null,
        isLocationSharing: isSharing
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DriverLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </DriverLayout>
    );
  }

  return (
    <DriverLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">{greeting}!</h1>
          <p className="text-green-100">Welcome back to your driver dashboard</p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Total Deliveries</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.totalDeliveries || 0}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <Award className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Completed</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.completedDeliveries || 0}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">On-Time Rate</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.onTimePercentage.toFixed(0)}%</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Award className="h-6 w-6 text-amber-600" />
              </div>
              <TrendingUp className="h-5 w-5 text-amber-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Rating</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.averageRating.toFixed(1)}/5</p>
          </div>
        </div>

        {/* Current Delivery Status */}
        {stats?.currentDelivery ? (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Navigation className="h-6 w-6 text-green-600" />
                Current Delivery
              </h2>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                In Progress
              </span>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Product</p>
                  <p className="font-semibold text-gray-900">
                    {stats.currentDelivery.order?.listingId?.title || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Pickup Location</p>
                  <p className="font-medium text-gray-900">
                    {stats.currentDelivery.delivery?.pickup?.location || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Dropoff Location</p>
                  <p className="font-medium text-gray-900">
                    {stats.currentDelivery.delivery?.dropoff?.location || 'N/A'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Distance</p>
                  <p className="font-semibold text-gray-900">
                    {stats.currentDelivery.delivery?.distance?.toFixed(1)} km
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Delivery Fee</p>
                  <p className="font-semibold text-gray-900">
                    Rs. {stats.currentDelivery.delivery?.fee?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Today's Expenses</p>
                  <p className="font-semibold text-gray-900">
                    Rs. {stats.todayExpenses.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/driver/deliveries')}
              className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              View Delivery Details
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Delivery</h3>
            <p className="text-gray-600">You don't have any active deliveries at the moment</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/driver/vehicle')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                <Truck className="h-6 w-6 text-blue-600" />
              </div>
              {stats?.vehicle && (
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                  Assigned
                </span>
              )}
            </div>
            <h3 className="font-bold text-gray-900 mb-1">My Vehicle</h3>
            <p className="text-sm text-gray-600">
              {stats?.vehicle 
                ? `${stats.vehicle.make} ${stats.vehicle.model}` 
                : 'No vehicle assigned'}
            </p>
          </button>

          <button
            onClick={() => navigate('/driver/expenses')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Track Expenses</h3>
            <p className="text-sm text-gray-600">
              Rs. {stats?.todayExpenses.toLocaleString()} today
            </p>
          </button>

          <button
            onClick={() => navigate('/driver/location')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                stats?.isLocationSharing 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {stats?.isLocationSharing ? 'Active' : 'Inactive'}
              </span>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Location Sharing</h3>
            <p className="text-sm text-gray-600">
              {stats?.isLocationSharing ? 'Sharing location' : 'Start sharing'}
            </p>
          </button>
        </div>

        {/* Status Alert */}
        {!stats?.isLocationSharing && stats?.currentDelivery && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-amber-900 mb-1">Location Sharing Inactive</h3>
                <p className="text-sm text-amber-800 mb-3">
                  Enable location sharing to help operations track your delivery in real-time.
                </p>
                <button
                  onClick={() => navigate('/driver/location')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Enable Location Sharing
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DriverLayout>
  );
};

export default DriverDashboard;