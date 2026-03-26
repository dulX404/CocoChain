import React, { useState, useEffect } from 'react';
import {
  FileText, Download, Search, Package, Truck, User, MapPin, DollarSign, X
} from 'lucide-react';

interface Expense {
  category: string;
  amount: number;
  date: string;
  description: string;
}

interface Delivery {
  _id: string;
  driver: { name: string; phone: string; licenseNumber: string; email: string };
  vehicle: { make: string; model: string; licensePlate: string; capacityKg: number };
  pickup: { location: string; lat: number; lng: number };
  dropoff: { location: string; lat: number; lng: number };
  distance: number;
  fee: number;
  status: string;
  completedAt: string;
  expenses: Expense[];
  totalExpenses: number;
  product: string;
  quantity: number;
}

const CompletedDeliveries = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    const mockDeliveries: Delivery[] = [
      {
        _id: '68e4dc6342734ae139ec9325',
        driver: {
          name: 'John Doe',
          phone: '0771234567',
          licenseNumber: 'DL12345',
          email: 'john.doe@example.com'
        },
        vehicle: {
          make: 'Toyota',
          model: 'Atlas',
          licensePlate: 'CAB-1234',
          capacityKg: 5000
        },
        pickup: {
          location: 'Colombo Fort Railway Station, Colombo',
          lat: 6.9344,
          lng: 79.8428
        },
        dropoff: {
          location: 'Kandy City Center, Kandy',
          lat: 7.2906,
          lng: 80.6337
        },
        distance: 115.5,
        fee: 25000,
        status: 'completed',
        completedAt: '2025-10-05T14:30:00Z',
        product: 'Premium Coconuts',
        quantity: 500,
        expenses: [
          { category: 'fuel', amount: 5000, date: '2025-10-05', description: 'Malabe Fuel Station' },
          { category: 'maintenance', amount: 6500, date: '2025-10-05', description: 'Oil change - Colombo Service Center' }
        ],
        totalExpenses: 11500
      },
      {
        _id: '68e4dc6342734ae139ec9326',
        driver: {
          name: 'Saman Perera',
          phone: '0779876543',
          licenseNumber: 'DL67890',
          email: 'saman.p@example.com'
        },
        vehicle: {
          make: 'Isuzu',
          model: 'Elf',
          licensePlate: 'WP-7890',
          capacityKg: 3000
        },
        pickup: {
          location: 'Negombo Fish Market, Negombo',
          lat: 7.2088,
          lng: 79.8358
        },
        dropoff: {
          location: 'Galle Face Green, Colombo',
          lat: 6.9271,
          lng: 79.8612
        },
        distance: 42.3,
        fee: 12000,
        status: 'completed',
        completedAt: '2025-10-06T10:15:00Z',
        product: 'Fresh Coconut Water',
        quantity: 300,
        expenses: [
          { category: 'fuel', amount: 3500, date: '2025-10-06', description: 'Shell Fuel Station - Ja-Ela' },
          { category: 'toll', amount: 300, date: '2025-10-06', description: 'Expressway toll' }
        ],
        totalExpenses: 3800
      },
      {
        _id: '68e4dc6342734ae139ec9327',
        driver: {
          name: 'Nimal Silva',
          phone: '0762345678',
          licenseNumber: 'DL45678',
          email: 'nimal.s@example.com'
        },
        vehicle: {
          make: 'Tata',
          model: 'Ace',
          licensePlate: 'GP-5432',
          capacityKg: 2000
        },
        pickup: {
          location: 'Dambulla Market, Dambulla',
          lat: 7.8608,
          lng: 80.6517
        },
        dropoff: {
          location: 'Mount Lavinia Beach, Colombo',
          lat: 6.8389,
          lng: 79.8636
        },
        distance: 152.8,
        fee: 18500,
        status: 'completed',
        completedAt: '2025-10-07T16:45:00Z',
        product: 'Coconut Oil Bottles',
        quantity: 200,
        expenses: [
          { category: 'fuel', amount: 4200, date: '2025-10-07', description: 'Ceypetco Station - Kurunegala' },
          { category: 'maintenance', amount: 2500, date: '2025-10-07', description: 'Tire repair - Kegalle' },
          { category: 'parking', amount: 250, date: '2025-10-07', description: 'Beach parking' }
        ],
        totalExpenses: 6950
      }
    ];

    setTimeout(() => {
      setDeliveries(mockDeliveries);
      setLoading(false);
    }, 800);
  }, []);

  const filteredDeliveries = deliveries.filter(d =>
    d.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.pickup.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.dropoff.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const generateReport = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setShowReportModal(true);
  };

  const downloadPDF = () => {
    if (!selectedDelivery) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const reportHTML = `<!DOCTYPE html>
<html>
<head>
  <title>Delivery Report - ${selectedDelivery._id.slice(-8)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #16a34a; padding-bottom: 20px; margin-bottom: 30px; }
    .header-left { display: flex; align-items: center; gap: 15px; }
    .header-left img { width: 60px; height: 60px; }
    .header-left h1 { font-size: 32px; color: #16a34a; margin-bottom: 5px; }
    .header-left p { color: #666; font-size: 14px; }
    .header-right { text-align: right; }
    .header-right h2 { color: #16a34a; font-size: 24px; margin-bottom: 5px; }
    .header-right p { color: #666; font-size: 12px; }
    .section { margin-bottom: 25px; }
    .section-title { font-size: 18px; font-weight: bold; color: #16a34a; margin-bottom: 15px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .info-item { margin-bottom: 12px; }
    .info-label { font-size: 12px; color: #666; margin-bottom: 4px; }
    .info-value { font-size: 14px; font-weight: 600; color: #000; }
    .route-box { padding: 15px; border-radius: 8px; margin-bottom: 15px; }
    .route-pickup { background: #dcfce7; border: 1px solid #86efac; }
    .route-dropoff { background: #fee2e2; border: 1px solid #fca5a5; }
    .route-title { font-size: 13px; font-weight: 600; margin-bottom: 5px; }
    .route-location { font-size: 14px; margin-bottom: 5px; }
    .route-coords { font-size: 11px; color: #666; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { background: #f3f4f6; padding: 12px; text-align: left; font-size: 13px; border-bottom: 2px solid #d1d5db; }
    td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
    .category-badge { padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-block; }
    .cat-fuel { background: #fed7aa; color: #9a3412; }
    .cat-toll { background: #bfdbfe; color: #1e3a8a; }
    .cat-maintenance { background: #e9d5ff; color: #581c87; }
    .cat-parking { background: #bbf7d0; color: #14532d; }
    .cat-other { background: #e5e7eb; color: #374151; }
    .summary-box { background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
    .summary-row { display: flex; justify-content: space-between; padding: 10px 0; font-size: 16px; }
    .summary-total { border-top: 2px solid #d1d5db; padding-top: 15px; margin-top: 10px; font-weight: bold; font-size: 20px; }
    .summary-total .amount { color: #16a34a; }
    .signature-section { display: flex; justify-content: space-between; margin-top: 40px; padding-top: 30px; border-top: 2px solid #e5e7eb; }
    .signature { text-align: center; }
    .signature-line { border-top: 2px solid #000; padding-top: 10px; min-width: 200px; margin-top: 60px; }
    .signature-title { font-weight: 600; margin-bottom: 3px; }
    .signature-subtitle { font-size: 12px; color: #666; }
    .footer { text-align: right; font-size: 12px; color: #666; }
    @media print {
      body { padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <img src="/logo.png" alt="CoCoChain Logo">
      <div>
        <h1>CoCoChain</h1>
        <p>Coconut Supply Chain Management</p>
      </div>
    </div>
    <div class="header-right">
      <h2>DELIVERY REPORT</h2>
      <p>Report ID: #${selectedDelivery._id.slice(-8)}</p>
      <p>Date: ${new Date().toLocaleDateString()}</p>
    </div>
  </div>

  <div class="section">
    <div class="section-title">📦 Delivery Details</div>
    <div class="info-grid">
      <div>
        <div class="info-item">
          <div class="info-label">Order ID</div>
          <div class="info-value">${selectedDelivery._id}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Product</div>
          <div class="info-value">${selectedDelivery.product}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Quantity</div>
          <div class="info-value">${selectedDelivery.quantity} units</div>
        </div>
      </div>
      <div>
        <div class="info-item">
          <div class="info-label">Completed Date</div>
          <div class="info-value">${new Date(selectedDelivery.completedAt).toLocaleString()}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Distance</div>
          <div class="info-value">${selectedDelivery.distance.toFixed(1)} km</div>
        </div>
        <div class="info-item">
          <div class="info-label">Status</div>
          <div class="info-value" style="color: #16a34a;">${selectedDelivery.status.toUpperCase()}</div>
        </div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">👤 Driver Information</div>
    <div class="info-grid">
      <div>
        <div class="info-item">
          <div class="info-label">Name</div>
          <div class="info-value">${selectedDelivery.driver.name}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Phone</div>
          <div class="info-value">${selectedDelivery.driver.phone}</div>
        </div>
      </div>
      <div>
        <div class="info-item">
          <div class="info-label">License Number</div>
          <div class="info-value">${selectedDelivery.driver.licenseNumber}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Email</div>
          <div class="info-value">${selectedDelivery.driver.email}</div>
        </div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">🚛 Vehicle Information</div>
    <div class="info-grid">
      <div class="info-item">
        <div class="info-label">Make & Model</div>
        <div class="info-value">${selectedDelivery.vehicle.make} ${selectedDelivery.vehicle.model}</div>
      </div>
      <div class="info-item">
        <div class="info-label">License Plate</div>
        <div class="info-value">${selectedDelivery.vehicle.licensePlate}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Capacity</div>
        <div class="info-value">${(selectedDelivery.vehicle.capacityKg / 1000).toFixed(1)}T</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">📍 Route Information</div>
    <div class="route-box route-pickup">
      <div class="route-title" style="color: #16a34a;">Pickup Location</div>
      <div class="route-location">${selectedDelivery.pickup.location}</div>
      <div class="route-coords">Coordinates: ${selectedDelivery.pickup.lat.toFixed(4)}, ${selectedDelivery.pickup.lng.toFixed(4)}</div>
    </div>
    <div class="route-box route-dropoff">
      <div class="route-title" style="color: #dc2626;">Dropoff Location</div>
      <div class="route-location">${selectedDelivery.dropoff.location}</div>
      <div class="route-coords">Coordinates: ${selectedDelivery.dropoff.lat.toFixed(4)}, ${selectedDelivery.dropoff.lng.toFixed(4)}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">💰 Expense Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Description</th>
          <th>Date</th>
          <th style="text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${selectedDelivery.expenses.map(expense => `
          <tr>
            <td><span class="category-badge cat-${expense.category}">${expense.category}</span></td>
            <td>${expense.description}</td>
            <td>${new Date(expense.date).toLocaleDateString()}</td>
            <td style="text-align: right; font-weight: 600;">Rs. ${expense.amount.toLocaleString()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Financial Summary</div>
    <div class="summary-box">
      <div class="summary-row">
        <span>Delivery Fee</span>
        <span style="font-weight: 600;">Rs. ${selectedDelivery.fee.toLocaleString()}</span>
      </div>
      <div class="summary-row">
        <span>Total Expenses</span>
        <span style="font-weight: 600; color: #dc2626;">- Rs. ${selectedDelivery.totalExpenses.toLocaleString()}</span>
      </div>
      <div class="summary-row summary-total">
        <span>Net Amount</span>
        <span class="amount">Rs. ${(selectedDelivery.fee - selectedDelivery.totalExpenses).toLocaleString()}</span>
      </div>
    </div>
  </div>

  <div class="signature-section">
    <div class="signature">
      <div class="signature-line">
        <div class="signature-title">Operations Manager</div>
        <div class="signature-subtitle">CoCoChain Logistics</div>
      </div>
    </div>
    <div class="footer">
      <p>Report generated on ${new Date().toLocaleString()}</p>
      <p>CoCoChain © 2025. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;

    printWindow.document.write(reportHTML);
    printWindow.document.close();

    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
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
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="CoCoChain" className="h-10 w-10" />
              <h1 className="text-2xl font-bold text-green-600">CoCoChain</h1>
            </div>
          </div>
        </nav>

        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading deliveries...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="CoCoChain" className="h-10 w-10" />
              <h1 className="text-2xl font-bold text-green-600">CoCoChain</h1>
            </div>
            <div className="text-sm text-gray-600">Operations Manager</div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FileText className="h-8 w-8 text-green-600" />
            Completed Deliveries
          </h2>
          <p className="text-gray-600 mt-2">View and generate reports for completed deliveries</p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by driver, vehicle, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
            />
          </div>
        </div>

        {/* Deliveries List */}
        {filteredDeliveries.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No deliveries found</h3>
            <p className="text-gray-600">Try adjusting your search</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDeliveries.map((delivery) => (
              <div key={delivery._id} className="bg-white rounded-lg border p-6 hover:border-green-300 hover:shadow-md transition-all">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    {/* Driver & Vehicle */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <User className="h-4 w-4 text-green-600" />
                        <span className="font-semibold text-lg text-gray-900">{delivery.driver.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-blue-600" />
                        <span className="text-gray-700">{delivery.vehicle.make} {delivery.vehicle.model} ({delivery.vehicle.licensePlate})</span>
                      </div>
                    </div>

                    {/* Route */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-green-600 mt-1" />
                        <div>
                          <div className="text-xs text-gray-500">From</div>
                          <div className="text-sm text-gray-900">{delivery.pickup.location}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-red-600 mt-1" />
                        <div>
                          <div className="text-xs text-gray-500">To</div>
                          <div className="text-sm text-gray-900">{delivery.dropoff.location}</div>
                        </div>
                      </div>
                    </div>

                    {/* Financials */}
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-gray-600">Fee: </span>
                        <span className="font-semibold text-green-600">Rs. {delivery.fee.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Expenses: </span>
                        <span className="font-semibold text-red-600">Rs. {delivery.totalExpenses.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Net: </span>
                        <span className="font-bold text-gray-900">Rs. {(delivery.fee - delivery.totalExpenses).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => generateReport(delivery)}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all"
                  >
                    <FileText className="h-5 w-5" />
                    View Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Report Modal */}
        {showReportModal && selectedDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-green-600 text-white p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Delivery Report</h2>
                <div className="flex items-center gap-3">
                  <button
                    onClick={downloadPDF}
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

              {/* Report Content */}
              <div className="p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 pb-6 border-b-2">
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

                {/* Delivery Info */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Delivery Details</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Order ID</p>
                      <p className="font-semibold">{selectedDelivery._id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Completed</p>
                      <p className="font-semibold">{new Date(selectedDelivery.completedAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Product</p>
                      <p className="font-semibold">{selectedDelivery.product}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Quantity</p>
                      <p className="font-semibold">{selectedDelivery.quantity} units</p>
                    </div>
                  </div>
                </div>

                {/* Driver & Vehicle */}
                <div className="mb-6 grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Driver</h3>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-600">Name</p>
                        <p className="font-semibold">{selectedDelivery.driver.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold">{selectedDelivery.driver.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">License</p>
                        <p className="font-semibold">{selectedDelivery.driver.licenseNumber}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Vehicle</h3>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-600">Make & Model</p>
                        <p className="font-semibold">{selectedDelivery.vehicle.make} {selectedDelivery.vehicle.model}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">License Plate</p>
                        <p className="font-semibold font-mono">{selectedDelivery.vehicle.licensePlate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Capacity</p>
                        <p className="font-semibold">{(selectedDelivery.vehicle.capacityKg / 1000).toFixed(1)}T</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Route */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Route</h3>
                  <div className="space-y-3">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm font-medium text-green-900 mb-1">Pickup</p>
                      <p className="text-gray-900">{selectedDelivery.pickup.location}</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <p className="text-sm font-medium text-red-900 mb-1">Dropoff</p>
                      <p className="text-gray-900">{selectedDelivery.dropoff.location}</p>
                    </div>
                  </div>
                </div>

                {/* Expenses */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Expenses</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold">Description</th>
                          <th className="px-4 py-3 text-right text-sm font-semibold">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {selectedDelivery.expenses.map((expense, index) => (
                          <tr key={index}>
                            <td className="px-4 py-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(expense.category)}`}>
                                {expense.category}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm">{expense.description}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-right">Rs. {expense.amount.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-gray-50 rounded-lg p-6 border-2">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Financial Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-700">Delivery Fee</span>
                      <span className="text-xl font-bold">Rs. {selectedDelivery.fee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Total Expenses</span>
                      <span className="text-xl font-bold text-red-600">- Rs. {selectedDelivery.totalExpenses.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t-2">
                      <span className="text-lg font-bold">Net Amount</span>
                      <span className="text-2xl font-bold text-green-600">Rs. {(selectedDelivery.fee - selectedDelivery.totalExpenses).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Signature */}
                <div className="flex justify-between items-end mt-8 pt-6 border-t-2">
                  <div className="text-center">
                    <div className="h-16 mb-2"></div>
                    <div className="border-t-2 border-gray-900 pt-2 min-w-[200px]">
                      <p className="font-semibold">Operations Manager</p>
                      <p className="text-sm text-gray-600">CoCoChain Logistics</p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>Generated: {new Date().toLocaleString()}</p>
                    <p className="mt-1">CoCoChain © 2025</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompletedDeliveries;