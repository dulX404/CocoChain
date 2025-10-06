// api/farmerAnalyticsApi.ts
import axios from 'axios';

const API_URL = "http://localhost:5001/api/farmer-analytics";

export const getFarmerAnalytics = async () => {
    const token = localStorage.getItem('token');
    
    console.log('Token exists:', !!token); // ← Add this
    console.log('Token value:', token?.substring(0, 20) + '...'); // ← Add this (partial for security)
    
    if (!token) {
        throw new Error('No authentication token found');
    }
    
    return await axios.get(`${API_URL}/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
    });
};