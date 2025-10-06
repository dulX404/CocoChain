import { useState, useEffect } from 'react';
import { getFarmerFinanceData, getExpenseEntries } from '../api/farmerFinanceApi';

interface MonthlyFinance {
  month: number;
  year: number;
  monthName: string;
  income: number;
  expenses: number;
  profit: number;
}

interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  totalProfit: number;
  year: number;
}

interface FinanceData {
  monthlyData: MonthlyFinance[];
  summary: FinanceSummary;
}

type ExpenseCategory = "maintenance" | "fertilizer" | "pesticides" | "others";

interface ExpenseEntry {
  _id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description?: string;
}

export const useFinanceData = (selectedYear: number, selectedMonth: number | null) => {
  const [financeData, setFinanceData] = useState<FinanceData | null>(null);
  const [expenseEntries, setExpenseEntries] = useState<ExpenseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFinanceData = async (year: number) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getFarmerFinanceData(year);
      
      if (response.data.success) {
        setFinanceData(response.data.data);
      }
    } catch (err: any) {
      console.error('Error fetching finance data:', err);
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenseEntries = async (month?: number | null, year?: number) => {
    try {
      const params: any = {};
      if (month) params.month = month;
      if (year) params.year = year;
      
      const response = await getExpenseEntries(params);
      
      if (response.data.success) {
        setExpenseEntries(response.data.data || []);
      }
    } catch (err: any) {
      console.error('Error fetching expense entries:', err);
      setExpenseEntries([]);
    }
  };

  const refetchData = async () => {
    await fetchFinanceData(selectedYear);
    await fetchExpenseEntries(selectedMonth, selectedYear);
  };

  useEffect(() => {
    fetchFinanceData(selectedYear);
    fetchExpenseEntries(selectedMonth, selectedYear);
  }, [selectedYear, selectedMonth]);

  return {
    financeData,
    expenseEntries,
    loading,
    error,
    refetchData,
  };
};