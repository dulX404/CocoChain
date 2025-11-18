import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  MapPin, Truck, Package, DollarSign, Navigation, Loader, AlertCircle,
  X, User, Phone, Eye, Map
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

const apiCall = async (endpoint: string) => {
  const token = getToken();
  const response = await fetch(`http://localhost:5001/api${endpoint}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('API failed');
  return response.json();
};

const mapContainerStyle = {
  width: '100%',
  height: '600px'
};

const defaultCenter = {
  lat: 7.8731,
  lng: 80.7718
};

const createPickupIcon = () => {
  const svg = `
    <svg width="120" height="50" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="100" height="35" rx="8" fill="white" stroke="#2563eb" stroke-width="3"/>
      <text x="60" y="33" text-anchor="middle" font-family="Arial" font-size="18" font-weight="bold" fill="#2563eb">PICKUP</text>
    </svg>
  `;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

const createDropoffIcon = () => {
  const svg = `
    <svg width="120" height="50" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="100" height="35" rx="8" fill="white" stroke="#dc2626" stroke-width="3"/>
      <text x="60" y="33" text-anchor="middle" font-family="Arial" font-size="18" font-weight="bold" fill="#dc2626">DROPOFF</text>
    </svg>
  `;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

const createTruckIcon = () => {
  const svg = `
    <svg width="80" height="80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="35" fill="white" stroke="#000" stroke-width="2"/>
      <g transform="translate(25, 30)">
        <rect x="0" y="5" width="30" height="15" fill="#1f2937" stroke="#fff" stroke-width="2"/>
        <rect x="2" y="0" width="26" height="7" fill="#374151" stroke="#fff" stroke-width="2"/>
        <circle cx="8" cy="22" r="3" fill="#1f2937" stroke="#fff" stroke-width="2"/>
        <circle cx="22" cy="22" r="3" fill="#1f2937" stroke="#fff" stroke-width="2"/>
        <rect x="10" y="8" width="4" height="5" fill="#3b82f6"/>
        <rect x="16" y="8" width="4" height="5" fill="#3b82f6"/>
      </g>
    </svg>
  `;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

const LiveTracking: React.FC = () => {
  const [activeDeliveries, setActiveDeliveries] = useState<ActiveDelivery[]>([]);
  const [selectedDeliveryForMap, setSelectedDeliveryForMap] = useState<ActiveDelivery | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [modalDelivery, setModalDelivery] = useState<ActiveDelivery | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [showInfoWindow, setShowInfoWindow] = useState(false);
  const [animatedPath, setAnimatedPath] = useState<Array<{ lat: number, lng: number }>>([]);
  const [animationProgress, setAnimationProgress] = useState(0);

  useEffect(() => {
    fetchActiveDeliveries();
    const interval = setInterval(fetchActiveDeliveries, 30000);
    return () => clearInterval(interval);
  }, []);

  // Continuous animation loop
  useEffect(() => {
    if (selectedDeliveryForMap) {
      const timer = setInterval(() => {
        setAnimationProgress(prev => (prev >= 1 ? 0 : prev + 0.01));
      }, 30);
      return () => clearInterval(timer);
    }
  }, [selectedDeliveryForMap]);

  // Create straight line animation
  useEffect(() => {
    if (selectedDeliveryForMap?.delivery) {
      const pickup = selectedDeliveryForMap.delivery.pickup;
      const dropoff = selectedDeliveryForMap.delivery.dropoff;

      if (pickup && dropoff) {
        const fullPath = createStraightPath(pickup, dropoff);
        const currentIndex = Math.floor(fullPath.length * animationProgress);
        setAnimatedPath(fullPath.slice(0, Math.max(currentIndex + 1, 2)));
      }
    }
  }, [selectedDeliveryForMap, animationProgress]);

  const createStraightPath = (
    start: { lat: number, lng: number },
    end: { lat: number, lng: number }
  ) => {
    const points = [];
    const steps = 100;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lat = start.lat + (end.lat - start.lat) * t;
      const lng = start.lng + (end.lng - start.lng) * t;
      points.push({ lat, lng });
    }
    return points;
  };

  const fetchActiveDeliveries = async () => {
    try {
      const response = await apiCall('/driver-location/active-deliveries');
      setActiveDeliveries(response);
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async (orderId: string) => {
    setLoadingExpenses(true);
    try {
      const response = await apiCall(`/manager-expense/order/${orderId}`);
      setExpenses(response.expenses || []);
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

  const handleViewOnMap = (delivery: ActiveDelivery) => {
    setSelectedDeliveryForMap(delivery);
    setAnimationProgress(0);
    setAnimatedPath([]);
    if (delivery.delivery) {
      const centerLat = (delivery.delivery.pickup.lat + delivery.delivery.dropoff.lat) / 2;
      const centerLng = (delivery.delivery.pickup.lng + delivery.delivery.dropoff.lng) / 2;
      setMapCenter({ lat: centerLat, lng: centerLng });
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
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

  const formatDateTime = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleTimeString();
    } catch {
      return 'N/A';
    }
  };

  const getVehicleCapacity = (vehicle: any) => {
    if (!vehicle || typeof vehicle.capacityKg !== 'number') return '0.0';
    return (vehicle.capacityKg / 1000).toFixed(1);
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
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="p-4 bg-gray-50 border-b">
                  <p className="text-sm text-gray-600">
                    {selectedDeliveryForMap
                      ? `Tracking: ${selectedDeliveryForMap.driver.name}`
                      : 'Select a delivery to view route on map'}
                  </p>
                  {selectedDeliveryForMap && (
                    <button
                      onClick={() => {
                        setSelectedDeliveryForMap(null);
                        setAnimatedPath([]);
                        setAnimationProgress(0);
                        setMapCenter(defaultCenter);
                      }}
                      className="mt-2 text-sm text-green-600 hover:text-green-700 font-medium"
                    >
                      Clear Map
                    </button>
                  )}
                </div>
                <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={selectedDeliveryForMap ? 11 : 9}
                  >
                    {selectedDeliveryForMap && selectedDeliveryForMap.driver.currentLocation && (
                      <>
                        <Marker
                          position={{
                            lat: selectedDeliveryForMap.delivery.pickup.lat,
                            lng: selectedDeliveryForMap.delivery.pickup.lng
                          }}
                          icon={{
                            url: createPickupIcon(),
                            scaledSize: new window.google.maps.Size(120, 50),
                            anchor: new window.google.maps.Point(60, 25)
                          }}
                        />

                        <Marker
                          position={{
                            lat: selectedDeliveryForMap.driver.currentLocation.lat,
                            lng: selectedDeliveryForMap.driver.currentLocation.lng
                          }}
                          onClick={() => setShowInfoWindow(true)}
                          icon={{
                            url: createTruckIcon(),
                            scaledSize: new window.google.maps.Size(80, 80),
                            anchor: new window.google.maps.Point(40, 40)
                          }}
                        />

                        <Marker
                          position={{
                            lat: selectedDeliveryForMap.delivery.dropoff.lat,
                            lng: selectedDeliveryForMap.delivery.dropoff.lng
                          }}
                          icon={{
                            url: createDropoffIcon(),
                            scaledSize: new window.google.maps.Size(120, 50),
                            anchor: new window.google.maps.Point(60, 25)
                          }}
                        />

                        {animatedPath.length > 1 && (
                          <>
                            <Polyline
                              path={animatedPath}
                              options={{
                                strokeColor: '#000000',
                                strokeOpacity: 0.7,
                                strokeWeight: 6,
                                geodesic: false,
                                zIndex: 1
                              }}
                            />
                            <Polyline
                              path={animatedPath.slice(-15)}
                              options={{
                                strokeColor: '#3b82f6',
                                strokeOpacity: 1,
                                strokeWeight: 8,
                                geodesic: false,
                                zIndex: 2
                              }}
                            />
                          </>
                        )}

                        {showInfoWindow && (
                          <InfoWindow
                            position={{
                              lat: selectedDeliveryForMap.driver.currentLocation.lat,
                              lng: selectedDeliveryForMap.driver.currentLocation.lng
                            }}
                            onCloseClick={() => setShowInfoWindow(false)}
                          >
                            <div className="p-2">
                              <h3 className="font-bold text-gray-900">{selectedDeliveryForMap.driver.name}</h3>
                              <p className="text-sm text-gray-600">
                                {selectedDeliveryForMap.vehicle.make} {selectedDeliveryForMap.vehicle.model}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {calculateDistance(
                                  selectedDeliveryForMap.driver.currentLocation.lat,
                                  selectedDeliveryForMap.driver.currentLocation.lng,
                                  selectedDeliveryForMap.delivery.dropoff.lat,
                                  selectedDeliveryForMap.delivery.dropoff.lng
                                ).toFixed(1)} km from destination
                              </p>
                            </div>
                          </InfoWindow>
                        )}
                      </>
                    )}
                  </GoogleMap>
                </LoadScript>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold">Active Deliveries</h2>
              {activeDeliveries.filter(d => d.delivery).map((delivery) => (
                <div
                  key={delivery.driver.id}
                  className={`bg-white rounded-lg shadow-sm border-2 p-4 transition-all ${selectedDeliveryForMap?.driver.id === delivery.driver.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200'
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

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewOnMap(delivery)}
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Map className="h-4 w-4" />
                      View Route
                    </button>
                    <button
                      onClick={() => handleViewDetails(delivery)}
                      className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {detailsModalOpen && modalDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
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
                        <p className="font-semibold">
                          {formatDateTime(modalDelivery.driver.currentLocation.lastUpdated)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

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
                      <p className="font-semibold">{getVehicleCapacity(modalDelivery.vehicle)}T</p>
                    </div>
                  </div>
                </div>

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

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Live Tracking Active</p>
              <p>Driver locations update every 60 seconds. Click "View Route" to see the animated delivery route from pickup to dropoff.</p>
            </div>
          </div>
        </div>
      </div>
    </OperationsManagerLayout>
  );
};

export default LiveTracking;