import React, { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';
import { updateMyEmail, verifyEmail } from '../../api/userApi';

interface Props {
    showMessage: (type: 'success' | 'error', text: string) => void;
    fetchProfile: () => Promise<void>;
}

const EmailTab: React.FC<Props> = ({ showMessage, fetchProfile }) => {
    const [emailData, setEmailData] = useState({ newEmail: '', password: '' });
    const [otpData, setOtpData] = useState({ email: '', otp: '', showOtpInput: false });
    const [saving, setSaving] = useState(false);

    const handleChangeEmail = async () => {
        if (!emailData.newEmail || !emailData.password) {
            showMessage('error', 'Please fill in all fields');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailData.newEmail)) {
            showMessage('error', 'Please enter a valid email address');
            return;
        }

        try {
            setSaving(true);
            const response = await updateMyEmail(emailData.newEmail, emailData.password);
            if (response.data.success) {
                showMessage('success', 'OTP sent to your new email! Please verify below.');
                setOtpData({ email: emailData.newEmail, otp: '', showOtpInput: true });
                setEmailData({ ...emailData, password: '' });
            }
        } catch (error: any) {
            showMessage('error', error.response?.data?.message || 'Failed to update email');
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otpData.otp || otpData.otp.length !== 6) {
            showMessage('error', 'Please enter a valid 6-digit OTP');
            return;
        }

        try {
            setSaving(true);
            const response = await verifyEmail({email: otpData.email,otp:otpData.otp});
            if (response.data) {
                showMessage('success', 'Email verified successfully!');
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    user.email = otpData.email;
                    localStorage.setItem('user', JSON.stringify(user));
                }
                setEmailData({ newEmail: '', password: '' });
                setOtpData({ email: '', otp: '', showOtpInput: false });
                await fetchProfile();
            }
        } catch (error: any) {
            showMessage('error', error.response?.data?.message || 'Failed to verify OTP');
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500";

    return (
        <div className="space-y-4">
            {!otpData.showOtpInput ? (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">New Email</label>
                        <input
                            type="email"
                            value={emailData.newEmail}
                            onChange={(e) => setEmailData({...emailData, newEmail: e.target.value})}
                            placeholder="newemail@example.com"
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Current Password (for verification)</label>
                        <input
                            type="password"
                            value={emailData.password}
                            onChange={(e) => setEmailData({...emailData, password: e.target.value})}
                            className={inputClass}
                        />
                    </div>
                    <button
                        onClick={handleChangeEmail}
                        disabled={saving}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:bg-gray-400"
                    >
                        <Mail className="h-5 w-5" />
                        {saving ? 'Updating...' : 'Update Email'}
                    </button>
                </>
            ) : (
                <>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                                <p className="text-blue-900 font-medium">Verification Required</p>
                                <p className="text-blue-700 text-sm mt-1">
                                    We've sent a 6-digit OTP to <strong>{otpData.email}</strong>. 
                                    Please check your email and enter the code below.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Enter OTP</label>
                        <input
                            type="text"
                            value={otpData.otp}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                setOtpData({...otpData, otp: value});
                            }}
                            placeholder="123456"
                            maxLength={6}
                            className={`${inputClass} text-center text-2xl tracking-widest`}
                        />
                        <p className="text-xs text-gray-500 mt-1">Enter the 6-digit code sent to your email</p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleVerifyOtp}
                            disabled={saving || otpData.otp.length !== 6}
                            className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            <CheckCircle className="h-5 w-5" />
                            {saving ? 'Verifying...' : 'Verify Email'}
                        </button>
                        <button
                            onClick={() => {
                                setOtpData({ email: '', otp: '', showOtpInput: false });
                                setEmailData({ newEmail: '', password: '' });
                            }}
                            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default EmailTab;