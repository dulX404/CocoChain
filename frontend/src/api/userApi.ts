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

