import { useEffect, useState } from "react";
import React from "react";

interface Payroll {
  _id: string;
  staffId: string;
  name: string;
  role: string;
  month: string;
  basicSalary: number;
  otHours: number;
  otRate: number;
  penalties: number;
  bonus: number;
  taxRate: number;
  absentDays: number;
  perDaySalary: number;
  netSalary: number;
}

const PayrollList = () => {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Payroll>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("");

  const fetchPayrolls = async () => {
    const res = await fetch("http://localhost:5001/api/payroll");
    const data = await res.json();
    setPayrolls(data);
  };

  useEffect(() => {
    fetchPayrolls();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    await fetch(`http://localhost:5001/api/payroll/${id}`, {
      method: 'DELETE'
    });
    fetchPayrolls();
  };

  const filteredPayrolls = payrolls.filter(p => {
    const matchesSearch = p.staffId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = selectedMonth === "" || p.month === selectedMonth;
    return matchesSearch && matchesMonth;
  });

  const calculateMonthlySummary = () => {
    const targetPayrolls = selectedMonth 
      ? payrolls.filter(p => p.month === selectedMonth)
      : filteredPayrolls;

    const totalNetSalary = targetPayrolls.reduce((sum, p) => sum + p.netSalary, 0);
    const totalBasicSalary = targetPayrolls.reduce((sum, p) => sum + p.basicSalary, 0);
    const totalBonus = targetPayrolls.reduce((sum, p) => sum + p.bonus, 0);
    const totalPenalties = targetPayrolls.reduce((sum, p) => sum + p.penalties, 0);
    const totalOTPaid = targetPayrolls.reduce((sum, p) => sum + (p.otHours * p.otRate), 0);
    const totalEmployees = targetPayrolls.length;

    return { totalNetSalary, totalBasicSalary, totalBonus, totalPenalties, totalOTPaid, totalEmployees };
  };

  const summary = calculateMonthlySummary();
  const uniqueMonths = [...new Set(payrolls.map(p => p.month))].sort();

  const startEditing = (payroll: Payroll) => {
    setEditingId(payroll._id);
    setEditData({ ...payroll });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleChange = (field: keyof Payroll, value: any) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const saveChanges = async (id: string) => {
    try {
      const perDaySalary = (editData.basicSalary || 0) / 30;
      const absentDeduction = perDaySalary * (editData.absentDays || 0);
      const grossSalary =
        (editData.basicSalary || 0) - absentDeduction +
        (editData.otHours || 0) * (editData.otRate || 0) +
        (editData.bonus || 0) - (editData.penalties || 0);
      const netSalary = grossSalary - grossSalary * (editData.taxRate || 0);

      await fetch(`http://localhost:5001/api/payroll/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...editData,
          perDaySalary,
          netSalary,
        })
      });
      fetchPayrolls();
      cancelEditing();
    } catch (err) {
      console.error(err);
      alert("Error updating payroll");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SLR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="p-6 max-w-full mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-green-900 mb-2">Payroll Management</h1>
          <p className="text-green-700">Manage and track employee compensation</p>
        </div>

        {/* Monthly Summary */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-green-100">
          <h3 className="text-xl font-semibold text-green-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            {selectedMonth 
              ? `Monthly Summary - ${new Date(selectedMonth + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}`
              : 'Overall Summary'}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">Total Employees</div>
              <div className="text-2xl font-bold mt-1">{summary.totalEmployees}</div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">Net Salary</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(summary.totalNetSalary)}</div>
            </div>
            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">Basic Salary</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(summary.totalBasicSalary)}</div>
            </div>
            <div className="bg-gradient-to-br from-green-400 to-green-500 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">Total Bonus</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(summary.totalBonus)}</div>
            </div>
            <div className="bg-gradient-to-br from-lime-500 to-lime-600 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">OT Payments</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(summary.totalOTPaid)}</div>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-4 text-white shadow-md">
              <div className="text-sm font-medium opacity-90">Penalties</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(summary.totalPenalties)}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6 border border-green-100">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-green-800 mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={e=>setSearchTerm(e.target.value)}
                placeholder="Search by Staff ID, Name, or Role..."
                className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div className="md:w-64">
              <label className="block text-sm font-medium text-green-800 mb-2">Filter by Month</label>
              <select 
                value={selectedMonth} 
                onChange={e=>setSelectedMonth(e.target.value)}
                className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              >
                <option value="">All Months</option>
                {uniqueMonths.map(month=>(
                  <option key={month} value={month}>
                    {new Date(month+'-01').toLocaleDateString('en-US', { year:'numeric', month:'long' })}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-green-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Staff ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Role</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Month</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Basic Salary</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">OT Hours</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">OT Rate</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Penalties</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Bonus</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Tax Rate</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Absent Days</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Per Day Salary</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Net Salary</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-100">
                {filteredPayrolls.map(p => (
                  <React.Fragment key={p._id}>
                    {editingId === p._id ? (
                      <tr className="bg-green-50">
                        <td colSpan={14} className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                            <input value={editData.staffId} onChange={e=>handleChange('staffId', e.target.value)} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input value={editData.name} onChange={e=>handleChange('name', e.target.value)} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input value={editData.role} onChange={e=>handleChange('role', e.target.value)} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input value={editData.month} onChange={e=>handleChange('month', e.target.value)} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.basicSalary} onChange={e=>handleChange('basicSalary', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.otHours} onChange={e=>handleChange('otHours', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.otRate} onChange={e=>handleChange('otRate', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.penalties} onChange={e=>handleChange('penalties', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.bonus} onChange={e=>handleChange('bonus', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.taxRate} onChange={e=>handleChange('taxRate', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <input type="number" value={editData.absentDays} onChange={e=>handleChange('absentDays', Number(e.target.value))} className="px-3 py-2 border border-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <span className="px-3 py-2 bg-green-100 rounded text-green-800 font-medium flex items-center">{((editData.basicSalary||0)/30).toFixed(2)}</span>
                            <span className="px-3 py-2 bg-green-100 rounded text-green-800 font-medium flex items-center">{(
                              ((editData.basicSalary||0)-(((editData.basicSalary||0)/30)*(editData.absentDays||0)))+
                              ((editData.otHours||0)*(editData.otRate||0))+
                              (editData.bonus||0)-(editData.penalties||0)
                            ).toFixed(2)}</span>
                            <div className="flex gap-2">
                              <button onClick={()=>saveChanges(p._id)} className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">Save</button>
                              <button onClick={cancelEditing} className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">Cancel</button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr className="hover:bg-green-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-700">{p.staffId}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.role}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{new Date(p.month+'-01').toLocaleDateString('en-US',{month:'short', year:'numeric'})}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 font-medium">{formatCurrency(p.basicSalary)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.otHours}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.otRate}</td>
                        <td className="px-4 py-3 text-sm text-red-600 font-medium">{formatCurrency(p.penalties)}</td>
                        <td className="px-4 py-3 text-sm text-green-600 font-medium">{formatCurrency(p.bonus)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{(p.taxRate*100).toFixed(1)}%</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.absentDays}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(p.perDaySalary)}</td>
                        <td className="px-4 py-3 text-sm text-green-700 font-bold">{formatCurrency(p.netSalary)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={()=>startEditing(p)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors">Edit</button>
                            <button onClick={()=>handleDelete(p._id)} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors">Delete</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {filteredPayrolls.length === 0 && (
                  <tr>
                    <td colSpan={14} className="text-center p-8 text-gray-500">
                      <div className="flex flex-col items-center">
                        <svg className="w-16 h-16 text-green-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p className="text-lg font-medium">
                          {searchTerm||selectedMonth ? 'No payrolls match your filters' : 'No payrolls found'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayrollList;