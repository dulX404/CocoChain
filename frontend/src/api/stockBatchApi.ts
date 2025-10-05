import axios from "axios";

const API = "http://localhost:5001/api/stock-batches";

export const getAllStockBatches = async () => {
  const res = await axios.get(API);
  return res.data.stockBatches;
};

export const getStockBatchById = async (id: string) => {
  const res = await axios.get(`${API}/${id}`);
  return res.data;
};

export const createStockBatch = async (batch: any) => {
  const res = await axios.post(API, batch);
  return res.data;
};

export const updateStockBatch = async (id: string, batch: any) => {
  const res = await axios.put(`${API}/${id}`, batch);
  return res.data;
};

export const deleteStockBatch = async (id: string) => {
  const res = await axios.delete(`${API}/${id}`);
  return res.data;
};
