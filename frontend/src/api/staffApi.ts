import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api/staff",
});

export const getAllStaff = (params?: any) => API.get("/", { params });
export const getStaffById = (id: string) => API.get(`/${id}`);
export const createStaff = (data: any) => API.post("/", data);
export const updateStaff = (id: string, data: any) => API.put(`/${id}`, data);
export const deleteStaff = (id: string) => API.delete(`/${id}`);
