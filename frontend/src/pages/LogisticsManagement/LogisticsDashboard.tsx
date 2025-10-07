import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  Truck, Users, Package, Radio, TrendingUp, AlertCircle,
  CheckCircle, Clock, DollarSign, Navigation, Loader, BarChart3
} from 'lucide-react';

interface DashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  inServiceVehicles: number;
  maintenanceVehicles: number;
  totalDrivers: number;
  availableDrivers: number;
  onDutyDrivers: number;
  activeDeliveries: number;
  completedToday: number;
  pendingOrders: number;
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

const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [vehiclesRes, driversRes, deliveriesRes] = await Promise.all([
        apiCall('/vehicle').catch(() => []),
        apiCall('/driverprofile').catch(() => []),
        apiCall('/driver-location/active-deliveries').catch(() => [])
      ]);

      const vehicles = Array.isArray(vehiclesRes) ? vehiclesRes : [];
      const drivers = Array.isArray(driversRes) ? driversRes : [];
      const activeDeliveries = Array.isArray(deliveriesRes) ? deliveriesRes : [];

      setStats({
        totalVehicles: vehicles.length,
        availableVehicles: vehicles.filter((v: any) => v.status === 'available').length,
        inServiceVehicles: vehicles.filter((v: any) => v.status === 'in_service').length,
        maintenanceVehicles: vehicles.filter((v: any) => v.status === 'out_of_service').length,
        totalDrivers: drivers.length,
        availableDrivers: drivers.filter((d: any) => d.availability === 'available').length,
        onDutyDrivers: drivers.filter((d: any) => d.availability === 'on_duty').length,
        activeDeliveries: activeDeliveries.length,
        completedToday: 0,
        pendingOrders: 0
      });

      // Mock recent activity
      setRecentActivity([
        { type: 'delivery', message: 'New delivery assigned to Driver', time: '5 mins ago', icon: Package, color: 'blue' },
        { type: 'vehicle', message: 'Vehicle maintenance completed', time: '1 hour ago', icon: Truck, color: 'green' },
        { type: 'driver', message: 'New driver added to fleet', time: '2 hours ago', icon: Users, color: 'purple' }
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Operations Dashboard</h1>
          <p className="text-green-100">Monitor and manage your fleet operations</p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Radio className="h-6 w-6 text-blue-600" />
              </div>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Active Deliveries</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.activeDeliveries || 0}</p>
            <p className="text-xs text-gray-500 mt-2">Real-time tracking active</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Available Drivers</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.availableDrivers || 0}</p>
            <p className="text-xs text-gray-500 mt-2">Out of {stats?.totalDrivers || 0} total</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Truck className="h-6 w-6 text-purple-600" />
              </div>
              <CheckCircle className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">Available Vehicles</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.availableVehicles || 0}</p>
            <p className="text-xs text-gray-500 mt-2">Out of {stats?.totalVehicles || 0} total</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <AlertCircle className="h-6 w-6 text-amber-600" />
              </div>
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <p className="text-gray-600 text-sm mb-1">In Maintenance</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.maintenanceVehicles || 0}</p>
            <p className="text-xs text-gray-500 mt-2">Vehicles under service</p>
          </div>
        </div>

        {/* Fleet Status Overview */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Vehicle Status */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Truck className="h-6 w-6 text-green-600" />
              Fleet Status
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-gray-900">Available</span>
                </div>
                <span className="text-2xl font-bold text-green-600">{stats?.availableVehicles}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <Navigation className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-900">In Service</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">{stats?.inServiceVehicles}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                  <span className="font-medium text-gray-900">Maintenance</span>
                </div>
                <span className="text-2xl font-bold text-orange-600">{stats?.maintenanceVehicles}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/logistics/vehicle')}
              className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              Manage Fleet
            </button>
          </div>

          {/* Driver Status */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Users className="h-6 w-6 text-green-600" />
              Driver Status
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-gray-900">Available</span>
                </div>
                <span className="text-2xl font-bold text-green-600">{stats?.availableDrivers}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <Radio className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-900">On Duty</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">{stats?.onDutyDrivers}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-600" />
                  <span className="font-medium text-gray-900">Total Drivers</span>
                </div>
                <span className="text-2xl font-bold text-gray-600">{stats?.totalDrivers}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/logistics/driverManagement')}
              className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              Manage Drivers
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6">
          <button
            onClick={() => navigate('/logistics/assignOrders')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="p-3 bg-blue-100 rounded-lg mb-4 group-hover:bg-blue-200 transition-colors w-fit">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Assign Orders</h3>
            <p className="text-sm text-gray-600">Manage delivery assignments</p>
          </button>

          <button
            onClick={() => navigate('/logistics/monitor')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="p-3 bg-green-100 rounded-lg mb-4 group-hover:bg-green-200 transition-colors w-fit">
              <Radio className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Live Tracking</h3>
            <p className="text-sm text-gray-600">{stats?.activeDeliveries} active deliveries</p>
          </button>

          <button
            onClick={() => navigate('/logistics/reports')}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md hover:border-green-300 transition-all text-left group"
          >
            <div className="p-3 bg-purple-100 rounded-lg mb-4 group-hover:bg-purple-200 transition-colors w-fit">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Analytics</h3>
            <p className="text-sm text-gray-600">View reports & insights</p>
          </button>

          <button
            onClick={() => navigate('/logistics/vehicle/create')}
            className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-md p-6 hover:shadow-lg transition-all text-left group"
          >
            <div className="p-3 bg-white/20 rounded-lg mb-4 w-fit">
              <Truck className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-white mb-1">Add Vehicle</h3>
            <p className="text-sm text-green-100">Expand your fleet</p>
          </button>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className={`p-3 bg-${activity.color}-100 rounded-lg`}>
                    <Icon className={`h-5 w-5 text-${activity.color}-600`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{activity.message}</p>
                    <p className="text-sm text-gray-600">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alert Section */}
        {stats && stats.maintenanceVehicles > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-amber-900 mb-1">Maintenance Alert</h3>
                <p className="text-sm text-amber-800 mb-3">
                  {stats.maintenanceVehicles} vehicle{stats.maintenanceVehicles > 1 ? 's are' : ' is'} currently under maintenance.
                </p>
                <button
                  onClick={() => navigate('/logistics/vehicle')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </OperationsManagerLayout>
  );
};

export default ManagerDashboard;