import React, { useState, useEffect } from 'react';
import { User, Lock, Mail, AlertCircle } from 'lucide-react';
import FarmerNavBar from '../../../components/FarmerNavbar';
import { getMyProfile } from '../../../api/userApi';
import ProfileTab from '../../../components/tabs/farmerProfile';
import EmailTab from '../../../components/tabs/farmerEmail';
import PasswordTab from '../../../components/tabs/farmerPassword';

type TabType = 'profile' | 'email' | 'password';
type MessageType = { type: 'success' | 'error'; text: string } | null;

const FarmerSettings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>('profile');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<MessageType>(null);
    const [profileData, setProfileData] = useState({
        name: '', phone: '', address: '', city: '', district: '',
        nic: '', gender: '', dateOfBirth: ''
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
                    name: data.name || '', phone: data.phone || '',
                    address: data.address || '', city: data.city || '',
                    district: data.district || '', nic: data.nic || '',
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

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-50">
                <FarmerNavBar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'profile' as TabType, label: 'Profile Information', icon: User },
        { id: 'email' as TabType, label: 'Change Email', icon: Mail },
        { id: 'password' as TabType, label: 'Change Password', icon: Lock }
    ];

    return (
        <div className="flex h-screen bg-gray-50">
            <FarmerNavBar />
            <div className="flex-1 overflow-auto">
                <div className="max-w-4xl mx-auto p-6 space-y-6">
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

                    {message && (
                        <div className={`p-4 rounded-lg flex items-center gap-3 ${
                            message.type === 'success' 
                                ? 'bg-green-50 text-green-800 border border-green-200' 
                                : 'bg-red-50 text-red-800 border border-red-200'
                        }`}>
                            <AlertCircle className="h-5 w-5" />
                            <span>{message.text}</span>
                        </div>
                    )}

                    <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                        <div className="flex border-b">
                            {tabs.map(tab => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex-1 px-6 py-4 font-medium ${
                                            activeTab === tab.id
                                                ? 'text-green-600 border-b-2 border-green-600'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        <Icon className="inline h-5 w-5 mr-2" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="p-6">
                            {activeTab === 'profile' && (
                                <ProfileTab 
                                    profileData={profileData}
                                    setProfileData={setProfileData}
                                    showMessage={showMessage}
                                />
                            )}
                            {activeTab === 'email' && (
                                <EmailTab showMessage={showMessage} fetchProfile={fetchProfile} />
                            )}
                            {activeTab === 'password' && (
                                <PasswordTab showMessage={showMessage} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FarmerSettings;