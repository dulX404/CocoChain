import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Save, AlertCircle, Download, Plus } from 'lucide-react';
import FarmerNavBar from '../../../components/FarmerNavbar';
import MonthlyFinanceTable from '../../../components/MonthlyFinanceTable';
import ExpenseEntriesTable from '../../../components/ExpenseEntriesTable';
import FinanceChart from '../../../components/FinanceChart';
import { useFinanceData } from '../../../hooks/useFinanceData';
import { addExpenseEntry, updateExpenseEntry, deleteExpenseEntry } from '../../../api/farmerFinanceApi';
import { generateFinanceReport, generateDetailedExpenseReport } from '../../../utils/pdfReportGenerator';

type ExpenseCategory = "maintenance" | "fertilizer" | "pesticides" | "others";

interface ExpenseEntry {
  _id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description?: string;
}

interface ExpenseFormData {
  date: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
}

const FarmerFinanceTracker: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExpenseEntry | null>(null);
  const [expenseForm, setExpenseForm] = useState<ExpenseFormData>({
    date: new Date().toISOString().split('T')[0],
    category: 'maintenance',
    amount: 0,
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Use custom hook for data fetching
  const { financeData, expenseEntries, loading, refetchData } = useFinanceData(selectedYear, selectedMonth);

  const handleSaveExpense = async () => {
    if (!expenseForm.date || !expenseForm.category || expenseForm.amount <= 0) {
      setMessage({ type: 'error', text: 'Please fill in all required fields with valid values' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    try {
      setSaving(true);
      
      if (editingEntry) {
        await updateExpenseEntry(editingEntry._id, expenseForm);
        setMessage({ type: 'success', text: 'Expense updated successfully!' });
      } else {
        await addExpenseEntry(expenseForm);
        setMessage({ type: 'success', text: 'Expense added successfully!' });
      }
      
      setShowExpenseForm(false);
      setEditingEntry(null);
      setExpenseForm({
        date: new Date().toISOString().split('T')[0],
        category: 'maintenance',
        amount: 0,
        description: '',
      });
      
      await refetchData();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      console.error('Error saving expense:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to save expense' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleEditEntry = (entry: ExpenseEntry) => {
    setEditingEntry(entry);
    setExpenseForm({
      date: entry.date.split('T')[0],
      category: entry.category,
      amount: entry.amount,
      description: entry.description || '',
    });
    setShowExpenseForm(true);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      await deleteExpenseEntry(entryId);
      setMessage({ type: 'success', text: 'Expense deleted successfully!' });
      await refetchData();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      console.error('Error deleting expense:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to delete expense' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const generateSummaryReport = async () => {
    if (!financeData) return;

    try {
      setDownloading(true);
      await generateFinanceReport(financeData, selectedYear);
      setMessage({ type: 'success', text: 'Summary report downloaded successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error generating PDF:', error);
      setMessage({ type: 'error', text: 'Failed to generate PDF' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const generateDetailedReport = async () => {
    if (!financeData) return;

    try {
      setDownloading(true);
      await generateDetailedExpenseReport(financeData, expenseEntries, selectedYear, selectedMonth);
      setMessage({ type: 'success', text: 'Detailed report downloaded successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error generating detailed report:', error);
      setMessage({ type: 'error', text: 'Failed to generate detailed report' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const handleExpenseFormChange = (field: keyof ExpenseFormData, value: string | number) => {
    if (field === 'category') {
      setExpenseForm(prev => ({ ...prev, [field]: value as ExpenseCategory }));
    } else {
      setExpenseForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const today = new Date().toISOString().split('T')[0];

  // Normalize monthlyData to always have all 12 months
  const normalizedMonthlyData = financeData ? (() => {
    const dataMap = new Map(financeData.monthlyData.map(d => [d.month, d]));
    return Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      return dataMap.get(month) || {
        month,
        year: selectedYear,
        monthName: monthNames[i],
        income: 0,
        expenses: 0,
        profit: 0
      };
    });
  })() : [];

  return (
    <div className="flex h-screen bg-gray-50">
      <FarmerNavBar />

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Finance Tracker</h1>
              <p className="text-gray-600 mt-1">Track your income, expenses, and profit</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={generateSummaryReport}
                disabled={downloading || !financeData}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="h-5 w-5" />
                {downloading ? 'Generating...' : 'Summary Report'}
              </button>
              <button
                onClick={generateDetailedReport}
                disabled={downloading || !financeData}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="h-5 w-5" />
                {downloading ? 'Generating...' : 'Detailed Report'}
              </button>
              <button
                onClick={() => {
                  setShowExpenseForm(!showExpenseForm);
                  setEditingEntry(null);
                  setExpenseForm({
                    date: new Date().toISOString().split('T')[0],
                    category: 'maintenance',
                    amount: 0,
                    description: '',
                  });
                }}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg flex items-center gap-2"
              >
                <Plus className="h-5 w-5" />
                Add Expense
              </button>
            </div>
          </div>

          {message && (
            <div
              className={`p-4 rounded-lg flex items-center gap-3 ${
                message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              <AlertCircle className="h-5 w-5" />
              <span>{message.text}</span>
            </div>
          )}

          {showExpenseForm && (
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {editingEntry ? 'Edit Expense' : 'Add New Expense'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) => handleExpenseFormChange('date', e.target.value)}
                    max={today}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => handleExpenseFormChange('category', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  >
                    <option value="maintenance">Maintenance</option>
                    <option value="fertilizer">Fertilizer</option>
                    <option value="pesticides">Pesticides</option>
                    <option value="others">Others</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (LKR) *</label>
                  <input
                    type="number"
                    value={expenseForm.amount}
                    onChange={(e) => handleExpenseFormChange('amount', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={expenseForm.description}
                    onChange={(e) => handleExpenseFormChange('description', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Brief description..."
                    maxLength={500}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSaveExpense}
                  disabled={saving}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <Save className="h-5 w-5" />
                  {saving ? 'Saving...' : (editingEntry ? 'Update' : 'Save')}
                </button>
                <button
                  onClick={() => {
                    setShowExpenseForm(false);
                    setEditingEntry(null);
                  }}
                  className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {financeData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-blue-100">Total Income</span>
                  <DollarSign className="h-8 w-8 text-blue-200" />
                </div>
                <p className="text-3xl font-bold">LKR {financeData.summary.totalIncome.toLocaleString()}</p>
              </div>

              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-red-100">Total Expenses</span>
                  <TrendingDown className="h-8 w-8 text-red-200" />
                </div>
                <p className="text-3xl font-bold">LKR {financeData.summary.totalExpenses.toLocaleString()}</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-100">Total Profit</span>
                  <TrendingUp className="h-8 w-8 text-green-200" />
                </div>
                <p className="text-3xl font-bold">LKR {financeData.summary.totalProfit.toLocaleString()}</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4 flex-wrap">
              <Calendar className="h-6 w-6 text-gray-600" />
              <label className="text-sm font-medium text-gray-700">Filter:</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                value={selectedMonth || ''}
                onChange={(e) => setSelectedMonth(e.target.value ? Number(e.target.value) : null)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Months</option>
                {monthNames.map((name, idx) => (
                  <option key={idx} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ExpenseEntriesTable 
            entries={expenseEntries}
            onEdit={handleEditEntry}
            onDelete={handleDeleteEntry}
          />

          <FinanceChart data={normalizedMonthlyData} loading={loading} />

          {financeData && (
            <MonthlyFinanceTable 
              monthlyData={normalizedMonthlyData}
              summary={financeData.summary}
              selectedYear={selectedYear}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default FarmerFinanceTracker;