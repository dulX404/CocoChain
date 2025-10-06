import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { updateMyProfile } from '../../api/userApi';

interface ProfileData {
    name: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    nic: string;
    gender: string;
    dateOfBirth: string;
}

interface Props {
    profileData: ProfileData;
    setProfileData: (data: ProfileData) => void;
    showMessage: (type: 'success' | 'error', text: string) => void;
}

const ProfileTab: React.FC<Props> = ({ profileData, setProfileData, showMessage }) => {
    const [saving, setSaving] = useState(false);
    const [nicError, setNicError] = useState('');
    const today = new Date().toISOString().split('T')[0];

    const validateNIC = (nic: string): boolean => {
        if (!nic) {
            setNicError('');
            return true;
        }
        const cleanNic = nic.trim().toUpperCase();
        const valid = /^\d{9}[VX]$/.test(cleanNic) || /^\d{12}$/.test(cleanNic);
        setNicError(valid ? '' : 'Invalid NIC format. Use 9 digits + V/X or 12 digits');
        return valid;
    };

    const handleNicChange = (value: string) => {
        const trimmedValue = value.slice(0, 12);
        setProfileData({...profileData, nic: trimmedValue});
        validateNIC(trimmedValue);
    };

    const handleSave = async () => {
        if (profileData.nic && !validateNIC(profileData.nic)) {
            showMessage('error', 'Please enter a valid NIC number');
            return;
        }
        if (profileData.phone && !/^\d{10}$/.test(profileData.phone)) {
            showMessage('error', 'Phone number must be exactly 10 digits');
            return;
        }

        try {
            setSaving(true);
            const response = await updateMyProfile(profileData);
            if (response.data.success) {
                showMessage('success', 'Profile updated successfully!');
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    user.name = profileData.name;
                    localStorage.setItem('user', JSON.stringify(user));
                }
            }
        } catch (error: any) {
            showMessage('error', error.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500";

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setProfileData({...profileData, phone: value});
                        }}
                        placeholder="0771234567"
                        maxLength={10}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <input
                    type="text"
                    value={profileData.address}
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    className={inputClass}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                        type="text"
                        value={profileData.city}
                        onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                    <input
                        type="text"
                        value={profileData.district}
                        onChange={(e) => setProfileData({...profileData, district: e.target.value})}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">NIC</label>
                    <input
                        type="text"
                        value={profileData.nic}
                        onChange={(e) => handleNicChange(e.target.value.toUpperCase())}
                        placeholder="123456789V or 199912345678"
                        maxLength={12}
                        className={`${inputClass} ${nicError ? 'border-red-500' : ''}`}
                    />
                    {nicError && <p className="text-red-500 text-xs mt-1">{nicError}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                    <select
                        value={profileData.gender}
                        onChange={(e) => setProfileData({...profileData, gender: e.target.value})}
                        className={inputClass}
                    >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                    <input
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                        max={today}
                        className={inputClass}
                    />
                </div>
            </div>

            <button
                onClick={handleSave}
                disabled={saving || !!nicError}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                <Save className="h-5 w-5" />
                {saving ? 'Saving...' : 'Save Profile'}
            </button>
        </div>
    );
};

export default ProfileTab;