import axios from "axios";

const API_URL = "http://localhost:5001/api/user";

export const registerUser = async (data: any) => {
  return await axios.post(`${API_URL}/register`, data);
};

export const verifyEmail = async (data: any) => {
  return await axios.post(`${API_URL}/verify-email`, data);
};

export const resendOTP = async (data: any) => {
  return await axios.post(`${API_URL}/resend-verification`, data);
};

export const loginUser = async (data: any) => {
  return await axios.post(`${API_URL}/login`, data);
};

export const forgotPassword = async (data: any) => {
  return await axios.post(`${API_URL}/forgot-password-otp`, data);
};

export const verifyOTP = async (data: any) => {
  return await axios.post(`${API_URL}/verify-otp`, data);
};

export const resetPassword = async (data: any) => {
  return await axios.put(`${API_URL}/reset-password-otp`, data);
};

export const getUserDashboard = async () => {
  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;

  return await axios.get(`${API_URL}/dashboard`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getUserProfile = async () => {
  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;

  return await axios.get(`${API_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
export const updateUserProfile = async (data: any) => {
  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;

  return await axios.put(`${API_URL}/profile`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

