import axios from "axios";

const API_URL = "http://localhost:5001/api/orders";

const getAuthHeader = () => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// ✅ Create Pre-Payment Order
export const createPrePaymentOrder = async (data: any) => {
    return await axios.post(`${API_URL}/create-prepayment`, data, {
        headers: getAuthHeader(),
    });
};

// ✅ Approve Payment (and assign driver)
export const approvePayment = async (data: any) => {
    return await axios.post(`${API_URL}/approve-payment`, data, {
        headers: getAuthHeader(),
    });
};

// ✅ Generate Order Bill (PDF)
export const generateOrderBill = async (orderId: string) => {
    return await axios.get(`${API_URL}/bill/${orderId}`, {
        headers: getAuthHeader(),
        responseType: "blob", // so it can download/open the PDF
    });
};

// ✅ Get all orders for the logged-in buyer
export const getMyOrders = async () => {
    return await axios.get(`${API_URL}/myorders`, {
        headers: getAuthHeader(),
    });
};

// ✅ Get all orders for the logged-in farmer
export const getFarmerOrders = async () => {
    return await axios.get(`${API_URL}/farmer-orders`, {
        headers: getAuthHeader(),
    });
};