import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  Users, Plus, Search, Filter, Eye, Trash2, Star, Award, TrendingUp,
  CheckCircle, XCircle, Clock, UserCheck, UserX, Loader, ChevronDown,
  Phone, Mail, MapPin, Calendar, Truck
} from 'lucide-react';

interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface DriverProfile {
  _id: string;
  userId: User;
  licenseNumber: string;
  licenseExpiry: string;
  experience: number;
  status: 'active' | 'inactive' | 'suspended' | 'on_leave';
  availability: 'available' | 'on_duty' | 'unavailable';
  currentVehicleId?: any;
  totalDeliveries: number;
  completedDeliveries: number;
  averageRating: number;
  onTimeDeliveryPercentage: number;
  joinDate: string;
  employmentType: string;
  createdAt: string;
}

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: { 'Content-Type': 'application/json' },
});

const DriverManagement: React.FC = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<DriverProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const response = await api.get<DriverProfile[]>('/driverprofile');
      setDrivers(response.data);
      setFilteredDrivers(response.data);
    } catch (err) {
      console.error('Error fetching drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = [...drivers];
    if (statusFilter !== 'all') result = result.filter(d => d.status === statusFilter);
    if (availabilityFilter !== 'all') result = result.filter(d => d.availability === availabilityFilter);
    if (searchTerm) {
      result = result.filter(d =>
        d.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.userId?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.licenseNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredDrivers(result);
  }, [drivers, searchTerm, statusFilter, availabilityFilter]);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, any> = {
      active: { icon: CheckCircle, text: 'Active', color: 'text-green-400 bg-green-400/20' },
      inactive: { icon: XCircle, text: 'Inactive', color: 'text-gray-400 bg-gray-400/20' },
      suspended: { icon: XCircle, text: 'Suspended', color: 'text-red-400 bg-red-400/20' },
      on_leave: { icon: Clock, text: 'On Leave', color: 'text-yellow-400 bg-yellow-400/20' },
    };
    return badges[status] || badges.active;
  };

  const getAvailabilityBadge = (availability: string) => {
    const badges: Record<string, any> = {
      available: { icon: UserCheck, text: 'Available', color: 'text-green-400 bg-green-400/20' },
      on_duty: { icon: TrendingUp, text: 'On Duty', color: 'text-blue-400 bg-blue-400/20' },
      unavailable: { icon: UserX, text: 'Unavailable', color: 'text-red-400 bg-red-400/20' },
    };
    return badges[availability] || badges.available;
  };

  const getStatusCount = (status: string) => drivers.filter(d => d.status === status).length;
  const getAvailabilityCount = (availability: string) => drivers.filter(d => d.availability === availability).length;

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Delete driver profile for ${name}?`)) {
      try {
        await api.delete(`/driverprofile/${id}`);
        fetchDrivers();
        alert('Driver profile deleted!');
      } catch (err) {
        alert('Failed to delete driver profile');
      }
    }
  };

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading drivers...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users className="h-8 w-8 text-green-600" />
                Driver Management
              </h1>
              <p className="text-gray-600 mt-1">Manage driver profiles and performance</p>
            </div>
            <button
              onClick={() => navigate('/logistics/driverManagement/create')}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              Add New Driver
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-700 text-sm font-medium">Total Drivers</p>
                  <p className="text-3xl font-bold text-gray-900">{drivers.length}</p>
                </div>
                <Users className="h-10 w-10 text-gray-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-700 text-sm font-medium">Available</p>
                  <p className="text-3xl font-bold text-green-900">{getAvailabilityCount('available')}</p>
                </div>
                <UserCheck className="h-10 w-10 text-green-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm font-medium">On Duty</p>
                  <p className="text-3xl font-bold text-blue-900">{getAvailabilityCount('on_duty')}</p>
                </div>
                <TrendingUp className="h-10 w-10 text-blue-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-700 text-sm font-medium">Active</p>
                  <p className="text-3xl font-bold text-purple-900">{getStatusCount('active')}</p>
                </div>
                <CheckCircle className="h-10 w-10 text-purple-600 opacity-70" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or license..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="relative">
              <button
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="flex items-center gap-2 px-4 py-2.5 border rounded-lg hover:bg-gray-50 min-w-[160px] justify-between"
              >
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-600" />
                  <span>Filters</span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              {showFilterDropdown && (
                <div className="absolute top-full mt-2 right-0 bg-white border rounded-lg shadow-lg z-10 min-w-[200px] p-2">
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-gray-600 px-2 py-1">Status</p>
                    {['all', 'active', 'inactive', 'on_leave'].map(s => (
                      <button key={s} onClick={() => setStatusFilter(s)} className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded capitalize">{s.replace('_', ' ')}</button>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 px-2 py-1">Availability</p>
                    {['all', 'available', 'on_duty', 'unavailable'].map(a => (
                      <button key={a} onClick={() => setAvailabilityFilter(a)} className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded capitalize">{a.replace('_', ' ')}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Driver Cards */}
        {filteredDrivers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No drivers found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || availabilityFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Get started by adding your first driver'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDrivers.map((driver) => {
              const statusBadge = getStatusBadge(driver.status);
              const availBadge = getAvailabilityBadge(driver.availability);
              const StatusIcon = statusBadge.icon;
              const AvailIcon = availBadge.icon;

              return (
                <div
                  key={driver._id}
                  className="group bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 border border-green-500/20 hover:border-green-400/40 hover:shadow-xl hover:shadow-green-400/10 transition-all duration-300 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400/5 via-transparent to-green-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-green-400/20 rounded-xl backdrop-blur-sm">
                        <Users className="h-8 w-8 text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{driver.userId?.name || 'N/A'}</h3>
                        <p className="text-green-400 text-sm">{driver.licenseNumber}</p>
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex gap-2 mb-4 relative z-10">
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusBadge.color}`}>
                      <StatusIcon className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">{statusBadge.text}</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${availBadge.color}`}>
                      <AvailIcon className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">{availBadge.text}</span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2 mb-4 relative z-10">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <Phone className="h-4 w-4 text-green-400" />
                      <span>{driver.userId?.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <Mail className="h-4 w-4 text-green-400" />
                      <span className="truncate">{driver.userId?.email || 'N/A'}</span>
                    </div>
                    {driver.currentVehicleId && (
                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <Truck className="h-4 w-4 text-green-400" />
                        <span>{driver.currentVehicleId.make} {driver.currentVehicleId.model}</span>
                      </div>
                    )}
                  </div>

                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-3 mb-4 relative z-10">
                    <div className="bg-black/20 rounded-lg p-3 border border-green-400/20">
                      <div className="flex items-center gap-2 mb-1">
                        <Award className="h-4 w-4 text-green-400" />
                        <span className="text-xs text-green-400 uppercase tracking-wider">Deliveries</span>
                      </div>
                      <span className="text-lg font-bold text-white">{driver.completedDeliveries}</span>
                    </div>
                    <div className="bg-black/20 rounded-lg p-3 border border-green-400/20">
                      <div className="flex items-center gap-2 mb-1">
                        <Star className="h-4 w-4 text-green-400" />
                        <span className="text-xs text-green-400 uppercase tracking-wider">Rating</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-lg font-bold text-white">{driver.averageRating.toFixed(1)}</span>
                        <span className="text-xs text-gray-400">/5.0</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/20 rounded-lg p-3 border border-green-400/20 mb-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-green-400 uppercase tracking-wider mb-1">On-Time Rate</div>
                        <div className="text-lg font-bold text-white">{driver.onTimeDeliveryPercentage.toFixed(0)}%</div>
                      </div>
                      <TrendingUp className="h-6 w-6 text-green-400" />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 relative z-10">
                    <button
                      onClick={() => navigate(`/logistics/driverManagement/${driver._id}`)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-green-400/20 hover:bg-green-400/30 rounded-lg transition-all duration-200"
                    >
                      <Eye className="h-4 w-4 text-green-400" />
                      <span className="text-green-400 font-medium">View</span>
                    </button>
                    <button
                      onClick={() => handleDelete(driver._id, driver.userId?.name || 'driver')}
                      className="flex items-center justify-center gap-2 py-2 px-4 bg-red-400/20 hover:bg-red-400/30 rounded-lg transition-all duration-200"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </OperationsManagerLayout>
  );
};

export default DriverManagement;