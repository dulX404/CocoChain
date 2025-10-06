//for farmer Finance

import React from 'react';
import { Edit, Trash2, Receipt } from 'lucide-react';

type ExpenseCategory = "maintenance" | "fertilizer" | "pesticides" | "others";

interface ExpenseEntry {
  _id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description?: string;
}

interface ExpenseEntriesTableProps {
  entries: ExpenseEntry[];
  onEdit: (entry: ExpenseEntry) => void;
  onDelete: (entryId: string) => void;
}

const ExpenseEntriesTable: React.FC<ExpenseEntriesTableProps> = ({ 
  entries, 
  onEdit, 
  onDelete 
}) => {
  const getCategoryLabel = (category: string) => {
    const labels: { [key: string]: string } = {
      maintenance: 'Maintenance',
      fertilizer: 'Fertilizer',
      pesticides: 'Pesticides',
      others: 'Others'
    };
    return labels[category] || category;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center gap-2 mb-4">
        <Receipt className="h-6 w-6 text-gray-700" />
        <h2 className="text-xl font-semibold text-gray-900">Expense Entries</h2>
        <span className="text-sm text-gray-500">({entries.length} entries)</span>
      </div>
      
      {entries.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Description</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Amount (LKR)</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {entries.map((entry) => (
                <tr key={entry._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(entry.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                      {getCategoryLabel(entry.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {entry.description || '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                    {entry.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onEdit(entry)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(entry._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8">
          <Receipt className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No expense entries found</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Expense" to create your first entry</p>
        </div>
      )}
    </div>
  );
};

export default ExpenseEntriesTable;