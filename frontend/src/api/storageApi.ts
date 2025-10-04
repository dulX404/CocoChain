import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api/storage",
});

export const getAllStorage = (params?: any) => API.get("/", { params });
export const getStorageById = (id: string) => API.get(`/${id}`);
export const createStorage = (data: any) => API.post("/", data);
export const updateAvailability = (id: string, availability: "Available" | "Occupied") =>
  API.patch(`/${id}/availability`, { availability });
export const deleteStorage = (id: string) => API.delete(`/${id}`);

// ✅ Proper download
export const downloadStorageReport = () => 
  axios.get("http://localhost:5001/api/storage/report/pdf", { responseType: "blob" });
