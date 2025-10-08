import React, { useState, useEffect } from 'react';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  FileText, Download, Search, Filter, Calendar, ChevronDown,
  Loader, Package, Truck, User, MapPin, DollarSign, X
} from 'lucide-react';

interface Delivery {
  _id: string;
  orderId: any;
  driverId: any;
  vehicleId: any;
  pickup: { lat: number; lng: number; location: string };
  dropoff: { lat: number; lng: number; location: string };
  distance: number;
  fee: number;
  status: string;
  completedAt?: string;
  expenses: any[];
  totalExpenses: number;
}

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const apiCall = async (endpoint: string) => {
  const token = getToken();
  const response = await fetch(`http://localhost:5001/api${endpoint}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('API failed');
  return response.json();
};

const CompletedDeliveries: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState<Delivery[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    fetchCompletedDeliveries();
  }, []);

  const fetchCompletedDeliveries = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockDeliveries: Delivery[] = [];
      setDeliveries(mockDeliveries);
      setFilteredDeliveries(mockDeliveries);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = [...deliveries];

    if (searchTerm) {
      result = result.filter(d =>
        d.driverId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.vehicleId?.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.pickup?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.dropoff?.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (dateFilter !== 'all') {
      const now = new Date();
      result = result.filter(d => {
        if (!d.completedAt) return false;
        const completedDate = new Date(d.completedAt);
        switch (dateFilter) {
          case 'today':
            return completedDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return completedDate >= weekAgo;
          case 'month':
            return completedDate.getMonth() === now.getMonth() && 
                   completedDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      });
    }

    setFilteredDeliveries(result);
  }, [deliveries, searchTerm, dateFilter]);

  const generateReport = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setShowReportModal(true);
  };

  const downloadReport = () => {
    window.print();
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      fuel: 'bg-orange-100 text-orange-700',
      toll: 'bg-blue-100 text-blue-700',
      maintenance: 'bg-purple-100 text-purple-700',
      parking: 'bg-green-100 text-green-700',
      other: 'bg-gray-100 text-gray-700'
    };
    return colors[category] || colors.other;
  };

  if (loading) {
    return (
      <OperationsManagerLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <Loader className="h-12 w-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading completed deliveries...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="h-8 w-8 text-green-600" />
                Completed Deliveries
              </h1>
              <p className="text-gray-600 mt-1">View and generate reports for completed deliveries</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-green-600">{filteredDeliveries.length}</span>
              <span className="text-gray-600">Total</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by driver, vehicle, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="flex items-center gap-2 px-4 py-2.5 border rounded-lg hover:bg-gray-50 min-w-[160px] justify-between"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-600" />
                  <span className="capitalize">{dateFilter === 'all' ? 'All Time' : dateFilter}</span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              
              {showFilterDropdown && (
                <div className="absolute top-full mt-2 right-0 bg-white border rounded-lg shadow-lg z-10 min-w-[160px]">
                  {['all', 'today', 'week', 'month'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => { setDateFilter(filter); setShowFilterDropdown(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 capitalize"
                    >
                      {filter === 'all' ? 'All Time' : filter === 'week' ? 'This Week' : filter === 'month' ? 'This Month' : filter}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Deliveries List */}
        {filteredDeliveries.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No completed deliveries found</h3>
            <p className="text-gray-600">
              {searchTerm || dateFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Completed deliveries will appear here'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDeliveries.map((delivery) => (
              <div
                key={delivery._id}
                className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-all hover:border-green-300"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1 grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Driver & Vehicle</p>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-green-600" />
                        <span className="font-semibold text-gray-900">{delivery.driverId?.name || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Truck className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-gray-700">{delivery.vehicleId?.licensePlate || 'N/A'}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-1">Route</p>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-900">{delivery.pickup?.location || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="h-4 w-4 text-red-600" />
                        <span className="text-sm text-gray-900">{delivery.dropoff?.location || 'N/A'}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-1">Financials</p>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">Fee:</span>
                          <span className="font-semibold text-green-600">Rs. {delivery.fee?.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">Expenses:</span>
                          <span className="font-semibold text-red-600">Rs. {delivery.totalExpenses?.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t">
                          <span className="text-sm font-medium text-gray-900">Net:</span>
                          <span className="font-bold text-gray-900">Rs. {(delivery.fee - delivery.totalExpenses).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => generateReport(delivery)}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
                  >
                    <FileText className="h-5 w-5" />
                    Generate Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Report Modal */}
        {showReportModal && selectedDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
              {/* Modal Header - No Print */}
              <div className="sticky top-0 bg-gradient-to-r from-green-600 to-green-700 text-white p-6 flex items-center justify-between print:hidden">
                <h2 className="text-2xl font-bold">Delivery Report</h2>
                <div className="flex items-center gap-3">
                  <button
                    onClick={downloadReport}
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                  >
                    <Download className="h-5 w-5" />
                    Download PDF
                  </button>
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Report Content - Printable */}
              <div className="p-8" id="printable-report">
                {/* Company Header */}
                <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-green-600">
                  <div className="flex items-center gap-4">
                    <img src="/logo.png" alt="CoCoChain" className="h-16 w-16" />
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">CoCoChain</h1>
                      <p className="text-sm text-gray-600">Coconut Supply Chain Management</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold text-green-600">DELIVERY REPORT</h2>
                    <p className="text-sm text-gray-600 mt-1">Report ID: #{selectedDelivery._id.slice(-8)}</p>
                    <p className="text-sm text-gray-600">Date: {new Date().toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Delivery Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Package className="h-5 w-5 text-green-600" />
                    Delivery Details
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Order ID</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.orderId?._id || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Product</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.orderId?.listingId?.title || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.orderId?.quantity || 0} units</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Completed Date</p>
                        <p className="font-semibold text-gray-900">
                          {selectedDelivery.completedAt ? new Date(selectedDelivery.completedAt).toLocaleString() : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Distance</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.distance?.toFixed(1)} km</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p className="font-semibold text-green-600 uppercase">{selectedDelivery.status}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Driver Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-green-600" />
                    Driver Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Name</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.driverId?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.driverId?.phone || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">License Number</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.driverId?.licenseNumber || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-semibold text-gray-900">{selectedDelivery.driverId?.email || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vehicle Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-green-600" />
                    Vehicle Information
                  </h3>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-600">Make & Model</p>
                      <p className="font-semibold text-gray-900">
                        {selectedDelivery.vehicleId?.make} {selectedDelivery.vehicleId?.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">License Plate</p>
                      <p className="font-semibold text-gray-900 font-mono">{selectedDelivery.vehicleId?.licensePlate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Capacity</p>
                      <p className="font-semibold text-gray-900">
                        {selectedDelivery.vehicleId?.capacityKg ? (selectedDelivery.vehicleId.capacityKg / 1000).toFixed(1) : 0}T
                      </p>
                    </div>
                  </div>
                </div>

                {/* Route Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    Route Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                      <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-900">Pickup Location</p>
                        <p className="text-gray-900">{selectedDelivery.pickup?.location || 'N/A'}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          Coordinates: {selectedDelivery.pickup?.lat}, {selectedDelivery.pickup?.lng}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
                      <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-900">Dropoff Location</p>
                        <p className="text-gray-900">{selectedDelivery.dropoff?.location || 'N/A'}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          Coordinates: {selectedDelivery.dropoff?.lat}, {selectedDelivery.dropoff?.lng}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expenses Breakdown */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Expense Breakdown
                  </h3>
                  {selectedDelivery.expenses && selectedDelivery.expenses.length > 0 ? (
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Category</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Description</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {selectedDelivery.expenses.map((expense: any, index: number) => (
                            <tr key={index}>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(expense.category)}`}>
                                  {expense.category}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">{expense.description || 'N/A'}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {new Date(expense.date).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                                Rs. {expense.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center py-4">No expenses recorded</p>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Financial Summary</h3>
                  <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Delivery Fee</span>
                        <span className="text-xl font-bold text-gray-900">Rs. {selectedDelivery.fee?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Total Expenses</span>
                        <span className="text-xl font-bold text-red-600">- Rs. {selectedDelivery.totalExpenses?.toLocaleString()}</span>
                      </div>
                      <div className="border-t-2 border-gray-300 pt-3 flex justify-between items-center">
                        <span className="text-lg font-bold text-gray-900">Net Amount</span>
                        <span className="text-2xl font-bold text-green-600">
                          Rs. {(selectedDelivery.fee - selectedDelivery.totalExpenses).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signature Section */}
                <div className="flex justify-between items-end pt-8 border-t-2 border-gray-200">
                  <div className="text-center">
                    <img src="/managerSign.png" alt="Signature" className="h-16 mb-2 mx-auto" />
                    <div className="border-t-2 border-gray-900 pt-2 min-w-[200px]">
                      <p className="font-semibold text-gray-900">Operations Manager</p>
                      <p className="text-sm text-gray-600">CoCoChain Logistics</p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>Report generated on {new Date().toLocaleString()}</p>
                    <p className="mt-1">CoCoChain © 2025. All rights reserved.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-report, #printable-report * {
            visibility: visible;
          }
          #printable-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </OperationsManagerLayout>
  );
};

export default CompletedDeliveries;