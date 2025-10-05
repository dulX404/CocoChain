import axios from "axios";

const API = "http://localhost:5001/api/summary";

export const getSummary = async () => {
  const res = await axios.get(API);
  return res.data; // returns { stocks: { delivered, pending }, storage: { available, occupied } }
};
