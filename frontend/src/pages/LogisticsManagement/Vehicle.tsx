import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { 
  Truck, Plus, Search, Filter, Eye, Trash2, Calendar, Gauge,
  AlertCircle, CheckCircle, XCircle, TrendingUp, ChevronDown, Loader
} from 'lucide-react';

interface ServiceRecord {
  date: string;
  description: string;
  cost: number;
  mileage: number;
  serviceCenter: string;
  nextServiceDue?: string;
}

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  year: number;
  capacityKg: number;
  licensePlate: string;
  status: 'available' | 'in_service' | 'out_of_service';
  currentDriver?: string;
  driverAssignedDate?: string;
  serviceRecords: ServiceRecord[];
  createdAt: string;
  updatedAt: string;
}

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const apiCall = async (endpoint: string, method: string = 'GET') => {
  const token = getToken();
  const response = await fetch(`http://localhost:5001/api${endpoint}`, {
    method,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) throw new Error('API request failed');
  return response.json();
};

const FleetManagement: React.FC = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/vehicle');
      if (Array.isArray(response)) {
        setVehicles(response);
        setFilteredVehicles(response);
      } else {
        setVehicles([]);
        setFilteredVehicles([]);
      }
    } catch (err: any) {
      setError('Failed to load vehicles');
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = [...vehicles];

    if (statusFilter !== 'all') {
      result = result.filter(v => v.status === statusFilter);
    }

    if (searchTerm) {
      result = result.filter(v => 
        v.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'capacity-high':
          return b.capacityKg - a.capacityKg;
        case 'capacity-low':
          return a.capacityKg - b.capacityKg;
        case 'name':
          return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
        default:
          return 0;
      }
    });

    setFilteredVehicles(result);
  }, [vehicles, searchTerm, statusFilter, sortBy]);

  const handleDeleteVehicle = async (id: string, licensePlate: string) => {
    if (window.confirm(`Are you sure you want to delete vehicle ${licensePlate}?`)) {
      try {
        await apiCall(`/vehicle/${id}`, 'DELETE');
        setVehicles(vehicles.filter(v => v._id !== id));
        alert('Vehicle deleted successfully!');
      } catch (err: any) {
        alert('Failed to delete vehicle');
        console.error('Error deleting vehicle:', err);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return { icon: CheckCircle, text: 'Available', color: 'text-green-400 bg-green-400/20' };
      case 'in_service':
        return { icon: TrendingUp, text: 'In Service', color: 'text-blue-400 bg-blue-400/20' };
      case 'out_of_service':
        return { icon: XCircle, text: 'Maintenance', color: 'text-orange-400 bg-orange-400/20' };
      default:
        return { icon: AlertCircle, text: 'Unknown', color: 'text-gray-400 bg-gray-400/20' };
    }
  };

  const getStatusCount = (status: string) => {
    return vehicles.filter(v => v.status === status).length;
  };

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading vehicles...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  if (error) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <AlertCircle className="h-12 w-12 text-red-600 mb-4" />
          <p className="text-red-600 font-medium mb-2">Error loading vehicles</p>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchVehicles}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Try Again
          </button>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Truck className="h-8 w-8 text-green-600" />
                Fleet Management
              </h1>
              <p className="text-gray-600 mt-1">Manage your vehicle fleet and maintenance records</p>
            </div>
            <button
              onClick={() => navigate('/logistics/vehicle/create')}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              Add New Vehicle
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-700 text-sm font-medium">Total Vehicles</p>
                  <p className="text-3xl font-bold text-gray-900">{vehicles.length}</p>
                </div>
                <Truck className="h-10 w-10 text-gray-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-700 text-sm font-medium">Available</p>
                  <p className="text-3xl font-bold text-green-900">{getStatusCount('available')}</p>
                </div>
                <CheckCircle className="h-10 w-10 text-green-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm font-medium">In Service</p>
                  <p className="text-3xl font-bold text-blue-900">{getStatusCount('in_service')}</p>
                </div>
                <TrendingUp className="h-10 w-10 text-blue-600 opacity-70" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-700 text-sm font-medium">Maintenance</p>
                  <p className="text-3xl font-bold text-orange-900">{getStatusCount('out_of_service')}</p>
                </div>
                <XCircle className="h-10 w-10 text-orange-600 opacity-70" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by make, model, or license plate..."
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
                  <span className="text-gray-700">
                    {statusFilter === 'all' ? 'All Status' : 
                     statusFilter === 'available' ? 'Available' :
                     statusFilter === 'in_service' ? 'In Service' : 'Maintenance'}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              
              {showFilterDropdown && (
                <div className="absolute top-full mt-2 right-0 bg-white border rounded-lg shadow-lg z-10 min-w-[200px]">
                  {['all', 'available', 'in_service', 'out_of_service'].map((status) => (
                    <button
                      key={status}
                      onClick={() => { setStatusFilter(status); setShowFilterDropdown(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 capitalize"
                    >
                      {status === 'all' ? 'All Status' : status.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
              <option value="capacity-high">Capacity (High-Low)</option>
              <option value="capacity-low">Capacity (Low-High)</option>
            </select>
          </div>
        </div>

        {/* Vehicles Grid - DARK MODE */}
        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <Truck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No vehicles found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Get started by adding your first vehicle'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle) => {
              const statusBadge = getStatusBadge(vehicle.status);
              const StatusIcon = statusBadge.icon;

              return (
                <div
                  key={vehicle._id}
                  className="group bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 border border-green-500/20 hover:border-green-400/40 hover:shadow-xl hover:shadow-green-400/10 transition-all duration-300 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400/5 via-transparent to-green-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="p-3 bg-green-400/20 rounded-xl backdrop-blur-sm flex-shrink-0">
                        <Truck className="h-6 w-6 text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-white truncate">
                          {vehicle.make} {vehicle.model}
                        </h3>
                        <p className="text-green-400 text-sm font-mono">{vehicle.licensePlate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusBadge.color} mb-4 relative z-10`}>
                    <span className={`h-2 w-2 rounded-full ${statusBadge.color.includes('green') ? 'bg-green-400' : statusBadge.color.includes('blue') ? 'bg-blue-400' : 'bg-orange-400'} animate-pulse`}></span>
                    <StatusIcon className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">{statusBadge.text}</span>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-3 mb-4 relative z-10">
                    <div className="bg-black/20 rounded-lg p-3 border border-green-400/20">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4 text-green-400" />
                        <span className="text-xs text-green-400 uppercase tracking-wider">Year</span>
                      </div>
                      <p className="text-lg font-bold text-white">{vehicle.year}</p>
                    </div>
                    <div className="bg-black/20 rounded-lg p-3 border border-green-400/20">
                      <div className="flex items-center gap-2 mb-1">
                        <Gauge className="h-4 w-4 text-green-400" />
                        <span className="text-xs text-green-400 uppercase tracking-wider">Capacity</span>
                      </div>
                      <p className="text-lg font-bold text-white">{(vehicle.capacityKg / 1000).toFixed(1)}T</p>
                    </div>
                  </div>

                  {/* Service Info */}
                  {vehicle.serviceRecords && vehicle.serviceRecords.length > 0 && (
                    <div className="mb-4 p-3 bg-blue-400/20 rounded-lg border border-blue-400/30 relative z-10">
                      <p className="text-xs text-blue-400 font-medium uppercase tracking-wider">
                        {vehicle.serviceRecords.length} service record{vehicle.serviceRecords.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 relative z-10">
                    <button
                      onClick={() => navigate(`/logistics/vehicle/${vehicle._id}`)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-green-400/20 hover:bg-green-400/30 rounded-lg transition-all duration-200"
                    >
                      <Eye className="h-4 w-4 text-green-400" />
                      <span className="text-green-400 font-medium">View</span>
                    </button>
                    <button
                      onClick={() => handleDeleteVehicle(vehicle._id, vehicle.licensePlate)}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-red-400/20 hover:bg-red-400/30 rounded-lg transition-all duration-200"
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

export default FleetManagement;