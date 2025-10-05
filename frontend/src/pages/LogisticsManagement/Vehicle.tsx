// src/pages/logistics/Vehicles.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Truck, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Trash2, 
  Calendar,
  Gauge,
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  ChevronDown,
  Loader
} from 'lucide-react';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';

// Types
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

// API Configuration
const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: { 'Content-Type': 'application/json' },
});

const Vehicles: React.FC = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch vehicles from backend
  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Vehicle[]>('/vehicle');
      if (Array.isArray(response.data)) {
        setVehicles(response.data);
        setFilteredVehicles(response.data);
      } else {
        setVehicles([]);
        setFilteredVehicles([]);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load vehicles');
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter and search logic
  useEffect(() => {
    let result = [...vehicles];

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(v => v.status === statusFilter);
    }

    // Search filter
    if (searchTerm) {
      result = result.filter(v => 
        v.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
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
    if (window.confirm(`Are you sure you want to delete vehicle ${licensePlate}? This action cannot be undone.`)) {
      try {
        await api.delete(`/vehicle/${id}`);
        setVehicles(vehicles.filter(v => v._id !== id));
        alert('Vehicle deleted successfully!');
      } catch (err: any) {
        alert(err?.response?.data?.message || 'Failed to delete vehicle');
        console.error('Error deleting vehicle:', err);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return {
          icon: CheckCircle,
          text: 'Available',
          bgColor: 'bg-green-50',
          textColor: 'text-green-700',
          borderColor: 'border-green-300',
          dotColor: 'bg-green-500'
        };
      case 'in_service':
        return {
          icon: TrendingUp,
          text: 'In Service',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-300',
          dotColor: 'bg-blue-500'
        };
      case 'out_of_service':
        return {
          icon: XCircle,
          text: 'Maintenance',
          bgColor: 'bg-orange-50',
          textColor: 'text-orange-700',
          borderColor: 'border-orange-300',
          dotColor: 'bg-orange-500'
        };
      default:
        return {
          icon: AlertCircle,
          text: 'Unknown',
          bgColor: 'bg-gray-50',
          textColor: 'text-gray-700',
          borderColor: 'border-gray-300',
          dotColor: 'bg-gray-500'
        };
    }
  };

  const getStatusCount = (status: string) => {
    return vehicles.filter(v => v.status === status).length;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
        <p className="text-gray-600">Loading vehicles...</p>
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
    <OperationsManagerLayout>
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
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
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
          >
            <Plus className="h-5 w-5" />
            Add New Vehicle
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-lg p-4">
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by make, model, or license plate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors min-w-[160px] justify-between"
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
              <div className="absolute top-full mt-2 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[200px]">
                <button
                  onClick={() => { setStatusFilter('all'); setShowFilterDropdown(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors rounded-t-lg"
                >
                  All Status
                </button>
                <button
                  onClick={() => { setStatusFilter('available'); setShowFilterDropdown(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors"
                >
                  Available
                </button>
                <button
                  onClick={() => { setStatusFilter('in_service'); setShowFilterDropdown(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors"
                >
                  In Service
                </button>
                <button
                  onClick={() => { setStatusFilter('out_of_service'); setShowFilterDropdown(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors rounded-b-lg"
                >
                  Maintenance
                </button>
              </div>
            )}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name (A-Z)</option>
            <option value="capacity-high">Capacity (High-Low)</option>
            <option value="capacity-low">Capacity (Low-High)</option>
          </select>
        </div>
      </div>

      {/* Vehicles Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Truck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No vehicles found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Get started by adding your first vehicle'}
          </p>
          {!searchTerm && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/logistics/vehicles/create')}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all"
            >
              <Plus className="h-5 w-5" />
              Add First Vehicle
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => {
            const statusBadge = getStatusBadge(vehicle.status);
            const StatusIcon = statusBadge.icon;

            return (
              <div
                key={vehicle._id}
                className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 hover:border-green-300"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="p-3 bg-green-50 rounded-xl flex-shrink-0">
                      <Truck className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 truncate">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <p className="text-sm text-gray-600 font-mono">{vehicle.licensePlate}</p>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusBadge.bgColor} ${statusBadge.textColor} ${statusBadge.borderColor} mb-4`}>
                  <span className={`h-2 w-2 rounded-full ${statusBadge.dotColor} animate-pulse`}></span>
                  <StatusIcon className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase tracking-wider">{statusBadge.text}</span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-xs text-gray-600 font-medium">Year</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{vehicle.year}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                      <Gauge className="h-4 w-4 text-gray-500" />
                      <span className="text-xs text-gray-600 font-medium">Capacity</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{(vehicle.capacityKg / 1000).toFixed(1)}T</p>
                  </div>
                </div>

                {/* Service Info */}
                {vehicle.serviceRecords && vehicle.serviceRecords.length > 0 && (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs text-blue-700 font-medium">
                      {vehicle.serviceRecords.length} service record{vehicle.serviceRecords.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => navigate(`/logistics/vehicles/${vehicle._id}`)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-all font-medium"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleDeleteVehicle(vehicle._id, vehicle.licensePlate)}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-all font-medium"
                  >
                    <Trash2 className="h-4 w-4" />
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

export default Vehicles;