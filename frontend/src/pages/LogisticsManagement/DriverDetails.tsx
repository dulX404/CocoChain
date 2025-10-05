// src/pages/logistics/DriverDetails.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { ArrowLeft, Edit3, Save, X, Star, Award, TrendingUp, Phone, Mail, MapPin, Calendar, Truck, CreditCard, User, Briefcase, Loader, AlertCircle } from 'lucide-react';

interface DriverProfile {
  _id: string;
  userId: { _id: string; name: string; email: string; phone: string; };
  licenseNumber: string;
  licenseExpiry: string;
  experience: number;
  emergencyContact: { name: string; phone: string; relationship: string; };
  address: { street: string; city: string; province: string; postalCode: string; };
  status: string;
  availability: string;
  currentVehicleId?: any;
  totalDeliveries: number;
  completedDeliveries: number;
  averageRating: number;
  onTimeDeliveryPercentage: number;
  joinDate: string;
  employmentType: string;
  salary: number;
}

const api = axios.create({ baseURL: 'http://localhost:5001/api' });

const DriverDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [editedDriver, setEditedDriver] = useState<DriverProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) fetchDriver();
  }, [id]);

  const fetchDriver = async () => {
    setLoading(true);
    try {
      const res = await api.get<DriverProfile>(`/driverProfile/${id}`);
      setDriver(res.data);
      setEditedDriver(res.data);
    } catch (err) {
      alert('Failed to load driver');
      navigate('/logistics/driverManagement');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editedDriver) return;
    setSaving(true);
    try {
      const res = await api.put<DriverProfile>(`/driverProfile/${editedDriver._id}`, editedDriver);
      setDriver(res.data);
      setEditedDriver(res.data);
      setIsEditing(false);
      alert('Driver updated!');
    } catch (err) {
      alert('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, any> = {
      active: { color: 'bg-green-100 text-green-700 border-green-300' },
      inactive: { color: 'bg-gray-100 text-gray-700 border-gray-300' },
      on_leave: { color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    };
    return badges[status] || badges.active;
  };

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading driver...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  if (!driver || !editedDriver) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <AlertCircle className="h-12 w-12 text-red-600 mb-4" />
          <p className="text-red-600 font-medium">Driver not found</p>
          <button onClick={() => navigate('/logistics/driverManagement')} className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Back</button>
        </div>
      </OperationsManagerLayout>
    );
  }

  const statusBadge = getStatusBadge(editedDriver.status);

  return (
    <OperationsManagerLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/logistics/driverManagement')} className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition">
              <ArrowLeft className="h-4 w-4" />Back
            </button>
            <div>
              <h1 className="text-3xl font-bold">{editedDriver.userId?.name || 'Driver'}</h1>
              <p className="text-gray-600">{editedDriver.licenseNumber}</p>
            </div>
          </div>
          <div className="flex gap-3">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                <Edit3 className="h-4 w-4" />Edit
              </button>
            ) : (
              <>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50">
                  {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving...</> : <><Save className="h-4 w-4" />Save</>}
                </button>
                <button onClick={() => { setEditedDriver(driver); setIsEditing(false); }} className="flex items-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition">
                  <X className="h-4 w-4" />Cancel
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                <div className="p-3 bg-green-50 rounded-lg"><User className="h-6 w-6 text-green-600" /></div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">Personal Information</h2>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border mt-2 ${statusBadge.color}`}>
                    <span className="text-sm font-medium uppercase">{editedDriver.status.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.userId?.name}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.userId?.email}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.userId?.phone}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
                  {isEditing ? (
                    <input type="number" min="0" value={editedDriver.experience} onChange={(e) => setEditedDriver({ ...editedDriver, experience: parseInt(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.experience} years</div>
                  )}
                </div>
              </div>
            </div>

            {/* License Info */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                <div className="p-3 bg-blue-50 rounded-lg"><CreditCard className="h-6 w-6 text-blue-600" /></div>
                <h2 className="text-xl font-bold">License Information</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                  {isEditing ? (
                    <input type="text" value={editedDriver.licenseNumber} onChange={(e) => setEditedDriver({ ...editedDriver, licenseNumber: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.licenseNumber}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  {isEditing ? (
                    <input type="date" value={editedDriver.licenseExpiry?.slice(0, 10)} onChange={(e) => setEditedDriver({ ...editedDriver, licenseExpiry: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{new Date(editedDriver.licenseExpiry).toLocaleDateString()}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                <div className="p-3 bg-purple-50 rounded-lg"><MapPin className="h-6 w-6 text-purple-600" /></div>
                <h2 className="text-xl font-bold">Address</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Street</label>
                  {isEditing ? (
                    <input type="text" value={editedDriver.address.street} onChange={(e) => setEditedDriver({ ...editedDriver, address: { ...editedDriver.address, street: e.target.value } })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.address.street}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  {isEditing ? (
                    <input type="text" value={editedDriver.address.city} onChange={(e) => setEditedDriver({ ...editedDriver, address: { ...editedDriver.address, city: e.target.value } })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.address.city}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.address.province}</div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                <div className="p-3 bg-red-50 rounded-lg"><Phone className="h-6 w-6 text-red-600" /></div>
                <h2 className="text-xl font-bold">Emergency Contact</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  {isEditing ? (
                    <input type="text" value={editedDriver.emergencyContact.name} onChange={(e) => setEditedDriver({ ...editedDriver, emergencyContact: { ...editedDriver.emergencyContact, name: e.target.value } })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.emergencyContact.name}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  {isEditing ? (
                    <input type="tel" value={editedDriver.emergencyContact.phone} onChange={(e) => setEditedDriver({ ...editedDriver, emergencyContact: { ...editedDriver.emergencyContact, phone: e.target.value } })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.emergencyContact.phone}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Relationship</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.emergencyContact.relationship}</div>
                </div>
              </div>
            </div>

            {/* Employment */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                <div className="p-3 bg-orange-50 rounded-lg"><Briefcase className="h-6 w-6 text-orange-600" /></div>
                <h2 className="text-xl font-bold">Employment Details</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  {isEditing ? (
                    <select value={editedDriver.employmentType} onChange={(e) => setEditedDriver({ ...editedDriver, employmentType: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg capitalize">{editedDriver.employmentType.replace('_', ' ')}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Join Date</label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">{new Date(editedDriver.joinDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salary (LKR)</label>
                  {isEditing ? (
                    <input type="number" min="0" value={editedDriver.salary} onChange={(e) => setEditedDriver({ ...editedDriver, salary: parseInt(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg">{editedDriver.salary.toLocaleString()}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Status & Availability */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-xl font-bold mb-6">Status & Availability</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  {isEditing ? (
                    <select value={editedDriver.status} onChange={(e) => setEditedDriver({ ...editedDriver, status: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="on_leave">On Leave</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg capitalize">{editedDriver.status.replace('_', ' ')}</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                  {isEditing ? (
                    <select value={editedDriver.availability} onChange={(e) => setEditedDriver({ ...editedDriver, availability: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="available">Available</option>
                      <option value="on_duty">On Duty</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg capitalize">{editedDriver.availability.replace('_', ' ')}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Performance Metrics */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
              <div className="space-y-4">
                <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg"><Award className="h-5 w-5 text-green-600" /></div>
                    <div>
                      <div className="text-sm text-gray-600">Total Deliveries</div>
                      <div className="text-2xl font-bold text-green-600">{editedDriver.totalDeliveries}</div>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg"><Star className="h-5 w-5 text-blue-600" /></div>
                    <div>
                      <div className="text-sm text-gray-600">Average Rating</div>
                      <div className="text-2xl font-bold text-blue-600">{editedDriver.averageRating.toFixed(1)} / 5.0</div>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg"><TrendingUp className="h-5 w-5 text-purple-600" /></div>
                    <div>
                      <div className="text-sm text-gray-600">On-Time Rate</div>
                      <div className="text-2xl font-bold text-purple-600">{editedDriver.onTimeDeliveryPercentage.toFixed(0)}%</div>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg"><Award className="h-5 w-5 text-orange-600" /></div>
                    <div>
                      <div className="text-sm text-gray-600">Completed</div>
                      <div className="text-2xl font-bold text-orange-600">{editedDriver.completedDeliveries}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {editedDriver.currentVehicleId && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4">Assigned Vehicle</h3>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-green-100 rounded-lg"><Truck className="h-5 w-5 text-green-600" /></div>
                  <div>
                    <div className="font-semibold">{editedDriver.currentVehicleId.make} {editedDriver.currentVehicleId.model}</div>
                    <div className="text-sm text-gray-600">{editedDriver.currentVehicleId.licensePlate}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-2 text-green-900">Quick Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-green-700">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {new Date(editedDriver.joinDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-green-700">
                  <CreditCard className="h-4 w-4" />
                  <span>License exp: {new Date(editedDriver.licenseExpiry).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-green-700">
                  <Briefcase className="h-4 w-4" />
                  <span>{editedDriver.experience} years experience</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </OperationsManagerLayout>
  );
};

export default DriverDetails;