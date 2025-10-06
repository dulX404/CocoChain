import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { changeMyPassword } from '../../api/userApi';

interface Props {
    showMessage: (type: 'success' | 'error', text: string) => void;
}

const PasswordTab: React.FC<Props> = ({ showMessage }) => {
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [saving, setSaving] = useState(false);

    const handleChangePassword = async () => {
        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            showMessage('error', 'Please fill in all fields');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showMessage('error', 'New passwords do not match');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            showMessage('error', 'Password must be at least 6 characters');
            return;
        }

        try {
            setSaving(true);
            const response = await changeMyPassword(
                passwordData.currentPassword,
                passwordData.newPassword,
                passwordData.confirmPassword
            );
            if (response.data.success) {
                showMessage('success', 'Password changed successfully!');
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            }
        } catch (error: any) {
            showMessage('error', error.response?.data?.message || 'Failed to change password');
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500";

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    className={inputClass}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    className={inputClass}
                />
                <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    className={inputClass}
                />
            </div>
            <button
                onClick={handleChangePassword}
                disabled={saving}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:bg-gray-400"
            >
                <Lock className="h-5 w-5" />
                {saving ? 'Changing...' : 'Change Password'}
            </button>
        </div>
    );
};

export default PasswordTab;