import axios from "axios";

const API_URL = "http://localhost:5001/api/user";

export const registerUser = async (data: any) => {
  return await axios.post(`${API_URL}/register`, data);
};
export const registerBuyer = async (data: any) => {
  return await axios.post(`${API_URL}/register-buyer`,data);
}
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

export const getEmployees = async (role?: string, name?: string) => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;

    let query = "";
    if (role || name) {
        const params = new URLSearchParams();
        if (role) params.append("role", role);
        if (name) params.append("name", name);
        query = `?${params.toString()}`;
    }

    return await axios.get(`${API_URL}/employees${query}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const addEmployee = async (data: any) => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;

    return await axios.post(`${API_URL}/employees`, data, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const editEmployee = async (id: string, data: any) => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;

    return await axios.put(`${API_URL}/employees/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const deleteEmployee = async (id: string) => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;

    return await axios.delete(`${API_URL}/employees/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

const getAuthHeader = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        const user = JSON.parse(userStr);
        return { Authorization: `Bearer ${user.token}` };
    }
    return {};
};

// Get my profile
export const getMyProfile = async () => {
    return await axios.get(`${API_URL}/profile`, {
        headers: getAuthHeader()
    });
};

// Update my profile
export const updateMyProfile = async (data: any) => {
    return await axios.put(`${API_URL}/profile`, data, {
        headers: getAuthHeader()
    });
};

// Update email
export const updateMyEmail = async (email: string, password: string) => {
    return await axios.put(`${API_URL}/update-email`, 
        { email, password }, 
        { headers: getAuthHeader() }
    );
};

// Change password
export const changeMyPassword = async (currentPassword: string, newPassword: string, confirmPassword: string) => {
    return await axios.put(`${API_URL}/change-password`, 
        { currentPassword, newPassword, confirmPassword }, 
        { headers: getAuthHeader() }
    );
};

