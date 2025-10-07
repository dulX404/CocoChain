import React, { useState, useEffect } from 'react';
import { User, Lock, Mail, AlertCircle, Loader } from 'lucide-react';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { getMyProfile } from '../../api/userApi';
import ProfileTab from '../../components/tabs/farmerProfile';
import EmailTab from '../../components/tabs/farmerEmail';
import PasswordTab from '../../components/tabs/farmerPassword';

type TabType = 'profile' | 'email' | 'password';
type MessageType = { type: 'success' | 'error'; text: string } | null;

const ManagerUserProfile: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>('profile');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<MessageType>(null);
    const [profileData, setProfileData] = useState({
        name: '', 
        phone: '', 
        address: '', 
        city: '', 
        district: '',
        nic: '', 
        gender: '', 
        dateOfBirth: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await getMyProfile();
            if (response.data.success) {
                const data = response.data.data;
                setProfileData({
                    name: data.name || '', 
                    phone: data.phone || '',
                    address: data.address || '', 
                    city: data.city || '',
                    district: data.district || '', 
                    nic: data.nic || '',
                    gender: data.gender || '',
                    dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : ''
                });
            }
        } catch (error) {
            showMessage('error', 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const showMessage = (type: 'success' | 'error', text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const tabs = [
        { id: 'profile' as TabType, label: 'Profile Information', icon: User },
        { id: 'email' as TabType, label: 'Change Email', icon: Mail },
        { id: 'password' as TabType, label: 'Change Password', icon: Lock }
    ];

    if (loading) {
        return (
            <OperationsManagerLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                        <Loader className="h-12 w-12 text-green-600 animate-spin mx-auto mb-4" />
                        <p className="text-gray-600">Loading profile...</p>
                    </div>
                </div>
            </OperationsManagerLayout>
        );
    }

    return (
        <OperationsManagerLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <User className="h-8 w-8 text-green-600" />
                        Profile Settings
                    </h1>
                    <p className="text-gray-600 mt-1">Manage your account information and security</p>
                </div>

                {/* Success/Error Message */}
                {message && (
                    <div className={`p-4 rounded-xl flex items-center gap-3 shadow-sm border ${
                        message.type === 'success' 
                            ? 'bg-green-50 text-green-800 border-green-200' 
                            : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                        <AlertCircle className="h-5 w-5 flex-shrink-0" />
                        <span className="font-medium">{message.text}</span>
                    </div>
                )}

                {/* Tabs Card */}
                <div className="bg-white rounded-xl shadow-sm border">
                    {/* Tab Navigation */}
                    <div className="flex border-b">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 px-6 py-4 font-medium transition-all ${
                                        activeTab === tab.id
                                            ? 'text-green-600 border-b-2 border-green-600 bg-green-50/50'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <Icon className="h-5 w-5" />
                                        <span className="hidden sm:inline">{tab.label}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {activeTab === 'profile' && (
                            <ProfileTab 
                                profileData={profileData}
                                setProfileData={setProfileData}
                                showMessage={showMessage}
                            />
                        )}
                        {activeTab === 'email' && (
                            <EmailTab 
                                showMessage={showMessage} 
                                fetchProfile={fetchProfile} 
                            />
                        )}
                        {activeTab === 'password' && (
                            <PasswordTab showMessage={showMessage} />
                        )}
                    </div>
                </div>
            </div>
        </OperationsManagerLayout>
    );
};

export default ManagerUserProfile;