import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import { MapPin, Truck, Package, DollarSign, Navigation, Loader, AlertCircle } from 'lucide-react';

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
    make: string;
    model: string;
    licensePlate: string;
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
  lat: 6.9271,
  lng: 79.8612
};

const LiveTracking: React.FC = () => {
  const [activeDeliveries, setActiveDeliveries] = useState<ActiveDelivery[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<ActiveDelivery | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState(defaultCenter);

  useEffect(() => {
    fetchActiveDeliveries();
    const interval = setInterval(fetchActiveDeliveries, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchActiveDeliveries = async () => {
    try {
      const response = await api.get<ActiveDelivery[]>('/driver-location/active-deliveries');
      setActiveDeliveries(response.data);
      if (response.data.length === 0) {
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    } finally {
      setLoading(false);
    }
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
                <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={13}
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
                            icon={{
                              url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                            }}
                          />

                          <Marker
                            position={{
                              lat: delivery.delivery.dropoff.lat,
                              lng: delivery.delivery.dropoff.lng
                            }}
                            icon={{
                              url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
                            }}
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
                            {selectedDelivery.driver.currentLocation && 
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

            <div className="space-y-4">
              <h2 className="text-lg font-bold">Active Deliveries</h2>
              {activeDeliveries.filter(d => d.delivery).map((delivery) => (
                <div
                  key={delivery.driver.id}
                  onClick={() => handleMarkerClick(delivery)}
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

                  <div className="space-y-2 text-sm">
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
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Live Tracking Active</p>
              <p>Driver locations update every 60 seconds. Click on a delivery card or map marker to view details.</p>
            </div>
          </div>
        </div>
      </div>
    </OperationsManagerLayout>
  );
};

export default LiveTracking;