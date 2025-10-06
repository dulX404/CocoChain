// this is farmers do not touch this
import React from 'react';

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

interface MonthlyFinanceTableProps {
  monthlyData: MonthlyFinance[];
  summary: FinanceSummary;
  selectedYear: number;
}

const MonthlyFinanceTable: React.FC<MonthlyFinanceTableProps> = ({ 
  monthlyData, 
  summary, 
  selectedYear 
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Month</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Income (LKR)</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Expenses (LKR)</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Profit/Loss (LKR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {monthlyData.map((data) => (
              <tr key={data.month} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{data.monthName} {data.year}</td>
                <td className="px-6 py-4 text-sm text-right text-gray-900">{data.income.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-right text-gray-900">{data.expenses.toLocaleString()}</td>
                <td className={`px-6 py-4 text-sm text-right font-semibold ${data.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {data.profit >= 0 ? '+' : ''}{data.profit.toLocaleString()}
                </td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-bold">
              <td className="px-6 py-4 text-sm text-gray-900">TOTAL ({selectedYear})</td>
              <td className="px-6 py-4 text-sm text-right text-gray-900">{summary.totalIncome.toLocaleString()}</td>
              <td className="px-6 py-4 text-sm text-right text-gray-900">{summary.totalExpenses.toLocaleString()}</td>
              <td className={`px-6 py-4 text-sm text-right ${summary.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {summary.totalProfit >= 0 ? '+' : ''}{summary.totalProfit.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MonthlyFinanceTable;