// src/pages/logistics/VehicleCreate.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Truck, 
  ArrowLeft,
  Save,
  X,
  Calendar, 
  Gauge, 
  AlertCircle,
  Info,
} from 'lucide-react';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';

interface VehicleFormData {
  make: string;
  model: string;
  year: number;
  capacityKg: number;
  licensePlate: string;
  status: 'available' | 'in_service' | 'out_of_service';
}

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: { 'Content-Type': 'application/json' },
});

const VehicleCreate: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<VehicleFormData>({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    capacityKg: 0,
    licensePlate: '',
    status: 'available',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.make.trim()) {
      newErrors.make = 'Vehicle make is required';
    }
    if (!formData.model.trim()) {
      newErrors.model = 'Vehicle model is required';
    }
    if (formData.year < 1990 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Please enter a valid year (1990 - ' + (new Date().getFullYear() + 1) + ')';
    }
    if (formData.capacityKg <= 0) {
      newErrors.capacityKg = 'Capacity must be greater than 0';
    }
    if (!formData.licensePlate.trim()) {
      newErrors.licensePlate = 'License plate is required';
    } else if (formData.licensePlate.length < 3) {
      newErrors.licensePlate = 'License plate must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await api.post('/vehicle', formData);
      alert('Vehicle added successfully!');
      navigate('/logistics/vehicle');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to add vehicle');
      console.error('Error creating vehicle:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof VehicleFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (

    <OperationsManagerLayout>
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/logistics/vehicle')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Fleet</span>
          </button>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Vehicle</h1>
            <p className="text-gray-600">Add a new vehicle to your fleet</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
          <div className="p-4 bg-green-50 rounded-xl">
            <Truck className="h-10 w-10 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Vehicle Information</h2>
            <p className="text-gray-600">Fill in the vehicle details below</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Make */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle Make *
              </label>
              <select
                value={formData.make}
                onChange={(e) => handleInputChange('make', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all ${
                  errors.make ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select Vehicle Make</option>
                <option value="Toyota">Toyota</option>
                <option value="Isuzu">Isuzu</option>
                <option value="Mitsubishi">Mitsubishi</option>
                <option value="Ford">Ford</option>
                <option value="Tata">Tata</option>
                <option value="Ashok Leyland">Ashok Leyland</option>
                <option value="Hino">Hino</option>
                <option value="Mercedes-Benz">Mercedes-Benz</option>
                <option value="Volvo">Volvo</option>
                <option value="Scania">Scania</option>
              </select>
              {errors.make && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.make}</span>
                </p>
              )}
            </div>

            {/* Model */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model *
              </label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all ${
                  errors.model ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., Hilux, D-Max, Triton"
              />
              {errors.model && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.model}</span>
                </p>
              )}
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Manufacturing Year *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleInputChange('year', parseInt(e.target.value) || new Date().getFullYear())}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all ${
                    errors.year ? 'border-red-500' : 'border-gray-300'
                  }`}
                  min="1990"
                  max={new Date().getFullYear() + 1}
                />
              </div>
              {errors.year && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.year}</span>
                </p>
              )}
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Capacity (Tons) *
              </label>
              <div className="relative">
                <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  value={formData.capacityKg ? (formData.capacityKg / 1000).toString() : ''}
                  onChange={(e) => handleInputChange('capacityKg', (parseFloat(e.target.value) || 0) * 1000)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all ${
                    errors.capacityKg ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 2.5"
                  min="0.1"
                  max="50"
                  step="0.1"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                <Info className="h-3 w-3" />
                Enter capacity in tons (e.g., 2.5 tons = 2,500 kg)
              </p>
              {errors.capacityKg && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.capacityKg}</span>
                </p>
              )}
            </div>

            {/* License Plate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License Plate *
              </label>
              <input
                type="text"
                value={formData.licensePlate}
                onChange={(e) => handleInputChange('licensePlate', e.target.value.toUpperCase())}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all font-mono ${
                  errors.licensePlate ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ABC-1234"
              />
              {errors.licensePlate && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.licensePlate}</span>
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initial Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value as any)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              >
                <option value="available">Available</option>
                <option value="in_service">In Service</option>
                <option value="out_of_service">Out of Service</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Set the current status of the vehicle</p>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <div className="flex gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 mb-1">Additional Information</h4>
                <p className="text-sm text-blue-700">
                  Service records and maintenance history can be added after creating the vehicle. 
                  You can also update vehicle details anytime from the vehicle details page.
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/logistics/vehicle')}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all duration-200 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding Vehicle...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Add Vehicle</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
    </OperationsManagerLayout>
  );
};

export default VehicleCreate;