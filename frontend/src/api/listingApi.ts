import axios from "axios";

const API_URL = "http://localhost:5001/api/listings";

const getAuthHeader = () => {
    const user = localStorage.getItem("user");
    const token = user ? JSON.parse(user).token : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// ✅ Create Listing (Farm Owner Only)
export const createListing = async (formData: FormData) => {
    return await axios.post(`${API_URL}`, formData, {
        headers: {
            ...getAuthHeader(),
            "Content-Type": "multipart/form-data",
        },
    });
};

// ✅ Get All Listings (Marketplace)
export const getAllListings = async () => {
    return await axios.get(`${API_URL}`);
};

// ✅ Get Authenticated User's Listings
export const getMyListings = async () => {
    return await axios.get(`${API_URL}/my`, { headers: getAuthHeader() });
};

// ✅ Get Single Listing by ID
export const getListingById = async (id: string) => {
    return await axios.get(`${API_URL}/${id}`);
};

// ✅ Update Listing (Owner only)
export const updateListing = async (id: string, formData: FormData) => {
    return await axios.put(`${API_URL}/${id}`, formData, {
        headers: {
            ...getAuthHeader(),
            "Content-Type": "multipart/form-data",
        },
    });
};

// ✅ Delete Listing (Owner only)
export const deleteListing = async (id: string) => {
    return await axios.delete(`${API_URL}/${id}`, { headers: getAuthHeader() });
};

// ✅ Distance Calculation (public)
export const calculateDistance = async (data: {
    origins: string[];
    destination: string;
}) => {
    return await axios.post(`http://localhost:5001/api/distance`, data);
};
