import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { 
  MapPin, Truck, Package, DollarSign, Navigation, Loader, AlertCircle, 
  X, User, Phone, Calendar, Tag
} from 'lucide-react';

interface Expense {
  _id: string;
  category: string;
  amount: number;
  date: string;
  description?: string;
  status: string;
}

interface ActiveDelivery {
  driver: {
    id: string;
    name: string;
    phone: string;
    currentLocation?: {
      lat: number;
      lng: number;
      lastUpdated: string;
    };
    licenseNumber: string;
  };
  vehicle: {
    _id: string;
    make: string;
    model: string;
    licensePlate: string;
    capacityKg: number;
  };
  order: any;
  delivery: {
    pickup: { lat: number; lng: number; location: string };
    dropoff: { lat: number; lng: number; location: string };
    distance: number;
    fee: number;
    status: string;
  };
}

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const api = axios.create({
  baseURL: 'http://localhost:5001/api'
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const mapContainerStyle = {
  width: '100%',
  height: '600px'
};

const defaultCenter = {
  lat: 7.8731,
  lng: 80.7718
};

const LiveTracking: React.FC = () => {
  const [activeDeliveries, setActiveDeliveries] = useState<ActiveDelivery[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<ActiveDelivery | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [modalDelivery, setModalDelivery] = useState<ActiveDelivery | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState(defaultCenter);

  useEffect(() => {
    fetchActiveDeliveries();
    const interval = setInterval(fetchActiveDeliveries, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchActiveDeliveries = async () => {
    try {
      const response = await api.get<ActiveDelivery[]>('/driver-location/active-deliveries');
      setActiveDeliveries(response.data);
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async (orderId: string) => {
    setLoadingExpenses(true);
    try {
      const response = await api.get(`/manager-expense/order/${orderId}`);
      setExpenses(response.data.expenses || []);
    } catch (err) {
      console.error('Error fetching expenses:', err);
      setExpenses([]);
    } finally {
      setLoadingExpenses(false);
    }
  };

  const handleViewDetails = (delivery: ActiveDelivery) => {
    setModalDelivery(delivery);
    setDetailsModalOpen(true);
    fetchExpenses(delivery.order._id);
  };

  const handleMarkerClick = (delivery: ActiveDelivery) => {
    setSelectedDelivery(delivery);
    if (delivery.driver.currentLocation) {
      setMapCenter({
        lat: delivery.driver.currentLocation.lat,
        lng: delivery.driver.currentLocation.lng
      });
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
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
          <p className="text-gray-600">Loading live tracking...</p>
        </div>
      </OperationsManagerLayout>
    );
  }

  return (
    <OperationsManagerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <MapPin className="h-8 w-8 text-green-600" />
                Live Tracking
              </h1>
              <p className="text-gray-600 mt-1">Monitor active deliveries in real-time</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-green-600">{activeDeliveries.length}</p>
              <p className="text-sm text-gray-600">Active Deliveries</p>
            </div>
          </div>
        </div>

        {activeDeliveries.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <Truck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Active Deliveries</h2>
            <p className="text-gray-600">All drivers are currently available</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={10}
                  >
                    {activeDeliveries.map((delivery) => {
                      if (!delivery.driver.currentLocation || !delivery.delivery) return null;

                      return (
                        <React.Fragment key={delivery.driver.id}>
                          <Marker
                            position={{
                              lat: delivery.driver.currentLocation.lat,
                              lng: delivery.driver.currentLocation.lng
                            }}
                            onClick={() => handleMarkerClick(delivery)}
                            icon={{
                              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="green" stroke-width="2">
                                  <path d="M5 17h14v-5l-1.5-1.5a2 2 0 0 0-1.4-.6H7.9a2 2 0 0 0-1.4.6L5 12v5z"/>
                                  <path d="M3 17h2M19 17h2"/>
                                  <circle cx="7" cy="17" r="2"/>
                                  <circle cx="17" cy="17" r="2"/>
                                </svg>
                              `)
                            }}
                          />

                          <Marker
                            position={{
                              lat: delivery.delivery.pickup.lat,
                              lng: delivery.delivery.pickup.lng
                            }}
                            icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' }}
                          />

                          <Marker
                            position={{
                              lat: delivery.delivery.dropoff.lat,
                              lng: delivery.delivery.dropoff.lng
                            }}
                            icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' }}
                          />

                          <Polyline
                            path={[
                              { lat: delivery.delivery.pickup.lat, lng: delivery.delivery.pickup.lng },
                              { lat: delivery.driver.currentLocation.lat, lng: delivery.driver.currentLocation.lng },
                              { lat: delivery.delivery.dropoff.lat, lng: delivery.delivery.dropoff.lng }
                            ]}
                            options={{
                              strokeColor: '#16a34a',
                              strokeOpacity: 0.8,
                              strokeWeight: 3
                            }}
                          />
                        </React.Fragment>
                      );
                    })}

                    {selectedDelivery?.driver.currentLocation && (
                      <InfoWindow
                        position={{
                          lat: selectedDelivery.driver.currentLocation.lat,
                          lng: selectedDelivery.driver.currentLocation.lng
                        }}
                        onCloseClick={() => setSelectedDelivery(null)}
                      >
                        <div className="p-2">
                          <h3 className="font-bold text-gray-900">{selectedDelivery.driver.name}</h3>
                          <p className="text-sm text-gray-600">{selectedDelivery.vehicle.make} {selectedDelivery.vehicle.model}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {selectedDelivery.driver.currentLocation && selectedDelivery.delivery &&
                              `${calculateDistance(
                                selectedDelivery.driver.currentLocation.lat,
                                selectedDelivery.driver.currentLocation.lng,
                                selectedDelivery.delivery.dropoff.lat,
                                selectedDelivery.delivery.dropoff.lng
                              ).toFixed(1)} km from destination`
                            }
                          </p>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </LoadScript>
              </div>
            </div>

            {/* Active Deliveries List */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Active Deliveries</h2>
              {activeDeliveries.filter(d => d.delivery).map((delivery) => (
                <div
                  key={delivery.driver.id}
                  className={`bg-white rounded-lg shadow-sm border-2 p-4 cursor-pointer transition-all ${
                    selectedDelivery?.driver.id === delivery.driver.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{delivery.driver.name}</h3>
                      <p className="text-sm text-gray-600">{delivery.vehicle.licensePlate}</p>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      En Route
                    </span>
                  </div>

                  <div className="space-y-2 text-sm mb-3">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Package className="h-4 w-4" />
                      <span className="truncate">{delivery.delivery.dropoff.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Navigation className="h-4 w-4" />
                      <span>{delivery.delivery.distance.toFixed(1)} km</span>
                    </div>
                    {delivery.driver.currentLocation && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="h-4 w-4" />
                        <span>
                          {calculateDistance(
                            delivery.driver.currentLocation.lat,
                            delivery.driver.currentLocation.lng,
                            delivery.delivery.dropoff.lat,
                            delivery.delivery.dropoff.lng
                          ).toFixed(1)} km remaining
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleViewDetails(delivery)}
                    className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Details Modal */}
        {detailsModalOpen && modalDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-gradient-to-r from-green-600 to-green-700 text-white p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Delivery Details</h2>
                  <p className="text-green-100">{modalDelivery.driver.name}</p>
                </div>
                <button
                  onClick={() => setDetailsModalOpen(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Driver Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <User className="h-5 w-5 text-green-600" />
                    Driver Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Name</p>
                      <p className="font-semibold">{modalDelivery.driver.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Phone</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {modalDelivery.driver.phone}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">License</p>
                      <p className="font-semibold">{modalDelivery.driver.licenseNumber}</p>
                    </div>
                    {modalDelivery.driver.currentLocation && (
                      <div>
                        <p className="text-gray-600">Last Location Update</p>
                        <p className="font-semibold">{new Date(modalDelivery.driver.currentLocation.lastUpdated).toLocaleTimeString()}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Vehicle Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-green-600" />
                    Vehicle Information
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Vehicle</p>
                      <p className="font-semibold">{modalDelivery.vehicle.make} {modalDelivery.vehicle.model}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">License Plate</p>
                      <p className="font-mono font-semibold">{modalDelivery.vehicle.licensePlate}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Capacity</p>
                      <p className="font-semibold">{(modalDelivery.vehicle.capacityKg / 1000).toFixed(1)}T</p>
                    </div>
                  </div>
                </div>

                {/* Order Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <Package className="h-5 w-5 text-green-600" />
                    Order Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Product</p>
                      <p className="font-semibold">{modalDelivery.order.listingId?.title || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Quantity</p>
                      <p className="font-semibold">{modalDelivery.order.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Distance</p>
                      <p className="font-semibold">{modalDelivery.delivery.distance.toFixed(1)} km</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Delivery Fee</p>
                      <p className="font-semibold">Rs. {modalDelivery.delivery.fee.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Expenses */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Delivery Expenses
                  </h3>
                  {loadingExpenses ? (
                    <div className="text-center py-4">
                      <Loader className="h-6 w-6 text-green-600 animate-spin mx-auto" />
                    </div>
                  ) : expenses.length === 0 ? (
                    <p className="text-gray-600 text-center py-4">No expenses recorded yet</p>
                  ) : (
                    <div className="space-y-2">
                      {expenses.map((expense) => (
                        <div key={expense._id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(expense.category)}`}>
                              {expense.category}
                            </span>
                            <div>
                              <p className="font-medium text-sm">{expense.description || 'No description'}</p>
                              <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <p className="font-bold">Rs. {expense.amount.toLocaleString()}</p>
                        </div>
                      ))}
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between items-center">
                          <p className="font-bold">Total Expenses</p>
                          <p className="text-xl font-bold text-green-600">
                            Rs. {expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Live Tracking Active</p>
              <p>Driver locations update every 60 seconds. Click "View Details" to see expenses and full delivery information.</p>
            </div>
          </div>
        </div>
      </div>
    </OperationsManagerLayout>
  );
};

export default LiveTracking;