import axios from "axios";

const API_URL = "http://localhost:5001/api/farmer-finance";

const getAuthToken = () => {
  const user = localStorage.getItem("user");
  if (user) {
    const userData = JSON.parse(user);
    return userData.token;
  }
  return null;
};

// Get farmer's monthly income data
export const getFarmerIncome = async () => {
  const token = getAuthToken();
  return await axios.get(`${API_URL}/income`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Get farmer's finance data (income, expenses, profit) for a specific year
export const getFarmerFinanceData = async (year?: number) => {
  const token = getAuthToken();
  return await axios.get(`${API_URL}/data`, {
    params: year ? { year } : {},
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Get expense breakdown by month (aggregated from entries)
export const getFarmerExpenseByMonth = async (month: number, year: number) => {
  const token = getAuthToken();
  return await axios.get(`${API_URL}/expenses/month`, {
    params: { month, year },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Add a new expense entry
export const addExpenseEntry = async (data: {
  date: string | Date;
  category: "maintenance" | "fertilizer" | "pesticides" | "others";
  amount: number;
  description?: string;
}) => {
  const token = getAuthToken();
  return await axios.post(`${API_URL}/expense-entries`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Get expense entries with optional filters
export const getExpenseEntries = async (filters?: {
  month?: number;
  year?: number;
  category?: "maintenance" | "fertilizer" | "pesticides" | "others";
}) => {
  const token = getAuthToken();
  return await axios.get(`${API_URL}/expense-entries`, {
    params: filters || {},
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Update an existing expense entry
export const updateExpenseEntry = async (
  entryId: string,
  data: {
    date?: string | Date;
    category?: "maintenance" | "fertilizer" | "pesticides" | "others";
    amount?: number;
    description?: string;
  }
) => {
  const token = getAuthToken();
  return await axios.put(`${API_URL}/expense-entries/${entryId}`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Delete an expense entry
export const deleteExpenseEntry = async (entryId: string) => {
  const token = getAuthToken();
  return await axios.delete(`${API_URL}/expense-entries/${entryId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};