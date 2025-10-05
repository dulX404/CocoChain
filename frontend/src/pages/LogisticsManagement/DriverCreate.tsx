import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { ArrowLeft, Save, X, User, Phone, CreditCard, MapPin, Briefcase, AlertCircle } from 'lucide-react';

interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

const api = axios.create({ baseURL: 'http://localhost:5001/api' });

const DriverCreate: React.FC = () => {
  const navigate = useNavigate();
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState({
    userId: '', licenseNumber: '', licenseExpiry: '', experience: 0,
    emergencyContact: { name: '', phone: '07', relationship: '' },
    address: { houseNo: '', street: '', city: '', province: '', postalCode: '' },
    status: 'active', availability: 'available', employmentType: 'full_time',
    salary: '', joinDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    api.get<User[]>('/driverProfile/available-users').then(res => setAvailableUsers(res.data)).catch(console.error);
  }, []);

  const validateField = (field: string, value: any): string => {
    switch (field) {
      case 'userId':
        return !value ? 'Please select a user' : '';
      case 'licenseNumber':
        return !value.trim() ? 'License number is required' : '';
      case 'licenseExpiry':
        return !value ? 'License expiry date is required' : '';
      case 'emergencyName':
        if (!formData.emergencyContact.name.trim()) return 'Emergency contact name is required';
        if (!/^[a-zA-Z\s]+$/.test(formData.emergencyContact.name)) return 'Name cannot contain numbers';
        return '';
      case 'emergencyPhone':
        const phone = formData.emergencyContact.phone;
        if (!phone || phone.length < 3) return 'Phone number is required';
        if (phone.length !== 10) return 'Phone must be exactly 10 digits';
        if (!phone.startsWith('07')) return 'Phone must start with 07';
        if (!/^07\d{8}$/.test(phone)) return 'Invalid phone number format';
        return '';
      case 'emergencyRelationship':
        return !formData.emergencyContact.relationship ? 'Please select relationship' : '';
      case 'houseNo':
        return !formData.address.houseNo.trim() ? 'House number is required' : '';
      case 'street':
        return !formData.address.street.trim() ? 'Street address is required' : '';
      case 'city':
        return !formData.address.city.trim() ? 'City is required' : '';
      case 'province':
        return !formData.address.province ? 'Province is required' : '';
      case 'postalCode':
        return !formData.address.postalCode.trim() ? 'Postal code is required' : '';
      case 'salary':
        return !formData.salary ? 'Salary is required' : '';
      default:
        return '';
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field as keyof typeof formData]);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    newErrors.userId = validateField('userId', formData.userId);
    newErrors.licenseNumber = validateField('licenseNumber', formData.licenseNumber);
    newErrors.licenseExpiry = validateField('licenseExpiry', formData.licenseExpiry);
    newErrors.emergencyName = validateField('emergencyName', '');
    newErrors.emergencyPhone = validateField('emergencyPhone', '');
    newErrors.emergencyRelationship = validateField('emergencyRelationship', '');
    newErrors.houseNo = validateField('houseNo', '');
    newErrors.street = validateField('street', '');
    newErrors.city = validateField('city', '');
    newErrors.province = validateField('province', '');
    newErrors.postalCode = validateField('postalCode', '');
    newErrors.salary = validateField('salary', '');
    
    const filtered = Object.fromEntries(Object.entries(newErrors).filter(([_, v]) => v !== ''));
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) {
      alert('Please fix all errors before submitting');
      return;
    }
    setLoading(true);
    try {
      await api.post('/driverProfile', {
        ...formData,
        salary: parseInt(formData.salary) || 0
      });
      alert('Driver created successfully!');
      navigate('/logistics/driverManagement');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to create driver');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handleNested = (parent: 'emergencyContact' | 'address', field: string, value: any) => {
    setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [field]: value } }));
    
    // Real-time validation for emergency contact
    if (parent === 'emergencyContact') {
      const fieldKey = `emergency${field.charAt(0).toUpperCase()}${field.slice(1)}`;
      if (touched[fieldKey]) {
        const error = validateField(fieldKey, value);
        setErrors(prev => ({ ...prev, [fieldKey]: error }));
      }
    }
    
    // Real-time validation for address
    if (parent === 'address' && touched[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handlePhoneChange = (value: string) => {
    // Keep 07 prefix locked
    if (!value.startsWith('07')) {
      value = '07' + value.replace(/^07/, '');
    }
    // Only allow numbers
    const numericValue = value.replace(/\D/g, '');
    // Limit to 10 digits
    const limitedValue = numericValue.slice(0, 10);
    handleNested('emergencyContact', 'phone', limitedValue);
  };

  const handleNameChange = (value: string) => {
    // Only allow letters and spaces
    const sanitized = value.replace(/[^a-zA-Z\s]/g, '');
    handleNested('emergencyContact', 'name', sanitized);
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  return (
    <OperationsManagerLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/logistics/driverManagement')} className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition">
            <ArrowLeft className="h-4 w-4" />Back
          </button>
          <div>
            <h1 className="text-3xl font-bold">Create Driver Profile</h1>
            <p className="text-gray-600">Add new driver to the fleet</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Selection */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <div className="p-3 bg-green-50 rounded-lg"><User className="h-6 w-6 text-green-600" /></div>
              <h2 className="text-xl font-bold">Select User</h2>
            </div>
            <select 
              value={formData.userId} 
              onChange={(e) => handleChange('userId', e.target.value)}
              onBlur={() => handleBlur('userId')}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.userId ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select user</option>
              {availableUsers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
            </select>
            {errors.userId && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.userId}</p>}
          </div>

          {/* License Info */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <div className="p-3 bg-blue-50 rounded-lg"><CreditCard className="h-6 w-6 text-blue-600" /></div>
              <h2 className="text-xl font-bold">License Information</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number *</label>
                <input 
                  type="text" 
                  value={formData.licenseNumber} 
                  onChange={(e) => handleChange('licenseNumber', e.target.value)}
                  onBlur={() => handleBlur('licenseNumber')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.licenseNumber ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="B1234567"
                />
                {errors.licenseNumber && <p className="text-xs text-red-600 mt-1">{errors.licenseNumber}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Expiry *</label>
                <input 
                  type="date" 
                  value={formData.licenseExpiry} 
                  onChange={(e) => handleChange('licenseExpiry', e.target.value)}
                  onBlur={() => handleBlur('licenseExpiry')}
                  min={getTodayDate()}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.licenseExpiry ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.licenseExpiry && <p className="text-xs text-red-600 mt-1">{errors.licenseExpiry}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Experience (years)</label>
                <input type="number" min="0" max="50" value={formData.experience} onChange={(e) => handleChange('experience', parseInt(e.target.value) || 0)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" />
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Name * (Letters only)</label>
                <input 
                  type="text" 
                  value={formData.emergencyContact.name} 
                  onChange={(e) => handleNameChange(e.target.value)}
                  onBlur={() => handleBlur('emergencyName')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.emergencyName ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="John Doe"
                />
                {errors.emergencyName && <p className="text-xs text-red-600 mt-1">{errors.emergencyName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone * (10 digits)</label>
                <input 
                  type="tel" 
                  value={formData.emergencyContact.phone} 
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  onBlur={() => handleBlur('emergencyPhone')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.emergencyPhone ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="0771234567"
                  maxLength={10}
                />
                {errors.emergencyPhone && <p className="text-xs text-red-600 mt-1">{errors.emergencyPhone}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Relationship *</label>
                <select 
                  value={formData.emergencyContact.relationship} 
                  onChange={(e) => handleNested('emergencyContact', 'relationship', e.target.value)}
                  onBlur={() => handleBlur('emergencyRelationship')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.emergencyRelationship ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="">Select relationship</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Child">Child</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Family">Family Member</option>
                  <option value="Friend">Friend</option>
                  <option value="Co-worker">Co-worker</option>
                  <option value="Relative">Other Relative</option>
                </select>
                {errors.emergencyRelationship && <p className="text-xs text-red-600 mt-1">{errors.emergencyRelationship}</p>}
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">House No *</label>
                <input 
                  type="text" 
                  value={formData.address.houseNo} 
                  onChange={(e) => handleNested('address', 'houseNo', e.target.value)}
                  onBlur={() => handleBlur('houseNo')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.houseNo ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="123"
                />
                {errors.houseNo && <p className="text-xs text-red-600 mt-1">{errors.houseNo}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Street *</label>
                <input 
                  type="text" 
                  value={formData.address.street} 
                  onChange={(e) => handleNested('address', 'street', e.target.value)}
                  onBlur={() => handleBlur('street')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.street ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Main Street"
                />
                {errors.street && <p className="text-xs text-red-600 mt-1">{errors.street}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <input 
                  type="text" 
                  value={formData.address.city} 
                  onChange={(e) => handleNested('address', 'city', e.target.value)}
                  onBlur={() => handleBlur('city')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Colombo"
                />
                {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Province *</label>
                <select 
                  value={formData.address.province} 
                  onChange={(e) => handleNested('address', 'province', e.target.value)}
                  onBlur={() => handleBlur('province')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.province ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="">Select province</option>
                  <option value="Western">Western</option>
                  <option value="Central">Central</option>
                  <option value="Southern">Southern</option>
                  <option value="Northern">Northern</option>
                  <option value="Eastern">Eastern</option>
                  <option value="North Western">North Western</option>
                  <option value="North Central">North Central</option>
                  <option value="Uva">Uva</option>
                  <option value="Sabaragamuwa">Sabaragamuwa</option>
                </select>
                {errors.province && <p className="text-xs text-red-600 mt-1">{errors.province}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Postal Code *</label>
                <input 
                  type="text" 
                  value={formData.address.postalCode} 
                  onChange={(e) => handleNested('address', 'postalCode', e.target.value)}
                  onBlur={() => handleBlur('postalCode')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.postalCode ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="00100"
                />
                {errors.postalCode && <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>}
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
                <select value={formData.employmentType} onChange={(e) => handleChange('employmentType', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                  <option value="full_time">Full Time</option>
                  <option value="part_time">Part Time</option>
                  <option value="contract">Contract</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Join Date</label>
                <input 
                  type="date" 
                  value={formData.joinDate} 
                  onChange={(e) => handleChange('joinDate', e.target.value)}
                  max={getTodayDate()}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Salary (LKR) *</label>
                <input 
                  type="text" 
                  value={formData.salary} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    handleChange('salary', value);
                  }}
                  onBlur={() => handleBlur('salary')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${errors.salary ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="50000"
                />
                {errors.salary && <p className="text-xs text-red-600 mt-1">{errors.salary}</p>}
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select value={formData.status} onChange={(e) => handleChange('status', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="on_leave">On Leave</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                <select value={formData.availability} onChange={(e) => handleChange('availability', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                  <option value="available">Available</option>
                  <option value="on_duty">On Duty</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/logistics/driverManagement')} className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition flex items-center gap-2">
              <X className="h-4 w-4" />Cancel
            </button>
            <button type="submit" disabled={loading} className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50 flex items-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating...</> : <><Save className="h-4 w-4" />Create Driver</>}
            </button>
          </div>
        </form>
      </div>
    </OperationsManagerLayout>
  );
};

export default DriverCreate;