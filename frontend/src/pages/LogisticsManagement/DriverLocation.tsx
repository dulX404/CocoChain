import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, Activity, CheckCircle, XCircle, Loader, AlertCircle } from 'lucide-react';
import DriverLayout from '../../components/DriverLayout';

interface LocationData {
  lat: number;
  lng: number;
  lastUpdated: string;
}

interface LocationStatus {
  isSharing: boolean;
  lastUpdate: Date | null;
  updateCount: number;
}

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const apiCall = async (endpoint: string, method: string = 'GET', body?: any) => {
  const token = getToken();
  const response = await fetch(`http://localhost:5001/api${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
};

const DriverLocation: React.FC = () => {
  const [locationStatus, setLocationStatus] = useState<LocationStatus>({
    isSharing: false,
    lastUpdate: null,
    updateCount: 0
  });
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    checkLocationPermission();
    loadLocationStatus();
  }, []);

  useEffect(() => {
    let intervalId: number | null = null;

    if (locationStatus.isSharing) {
      // Update location immediately when sharing starts
      updateLocation();
      
      // Then update every 60 seconds
      intervalId = window.setInterval(() => {
        updateLocation();
      }, 60000);
    }

    return () => {
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [locationStatus.isSharing]);

  const checkLocationPermission = async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        setPermissionStatus(result.state as 'granted' | 'denied' | 'prompt');
        
        result.addEventListener('change', () => {
          setPermissionStatus(result.state as 'granted' | 'denied' | 'prompt');
        });
      } catch (err) {
        console.error('Error checking permission:', err);
      }
    }
  };

  const loadLocationStatus = () => {
    const saved = localStorage.getItem('locationSharing');
    if (saved) {
      const status = JSON.parse(saved);
      setLocationStatus({
        ...status,
        lastUpdate: status.lastUpdate ? new Date(status.lastUpdate) : null
      });
    }
  };

  const saveLocationStatus = (status: LocationStatus) => {
    localStorage.setItem('locationSharing', JSON.stringify(status));
    setLocationStatus(status);
  };

  const updateLocation = () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          lastUpdated: new Date().toISOString()
        };

        try {
          await apiCall('/driver-location/update', 'POST', {
            lat: location.lat,
            lng: location.lng
          });

          setCurrentLocation(location);
          const newStatus = {
            ...locationStatus,
            lastUpdate: new Date(),
            updateCount: locationStatus.updateCount + 1
          };
          saveLocationStatus(newStatus);
          
          if (locationStatus.updateCount === 0) {
            showSuccess('Location sharing started successfully');
          }
        } catch (err: any) {
          console.error('Error updating location:', err);
          showError('Failed to update location. Please try again.');
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionStatus('denied');
          showError('Location permission denied. Please enable it in your browser settings.');
          stopSharing();
        } else {
          showError('Unable to retrieve your location. Please check your GPS settings.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const startSharing = async () => {
    setLoading(true);
    setError(null);

    if (permissionStatus === 'denied') {
      showError('Location permission is denied. Please enable it in your browser settings.');
      setLoading(false);
      return;
    }

    try {
      // Request permission and get initial location
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            lastUpdated: new Date().toISOString()
          };

          await apiCall('/driver-location/update', 'POST', {
            lat: location.lat,
            lng: location.lng
          });

          setCurrentLocation(location);
          const newStatus = {
            isSharing: true,
            lastUpdate: new Date(),
            updateCount: 1
          };
          saveLocationStatus(newStatus);
          showSuccess('Location sharing started successfully');
          setLoading(false);
        },
        (err) => {
          console.error('Geolocation error:', err);
          if (err.code === err.PERMISSION_DENIED) {
            setPermissionStatus('denied');
            showError('Location permission denied');
          } else {
            showError('Unable to get your location');
          }
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } catch (err: any) {
      showError(err.message || 'Failed to start location sharing');
      setLoading(false);
    }
  };

  const stopSharing = () => {
    const newStatus = {
      isSharing: false,
      lastUpdate: null,
      updateCount: 0
    };
    saveLocationStatus(newStatus);
    setCurrentLocation(null);
    showSuccess('Location sharing stopped');
  };

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  const formatTime = (date: Date | null) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return `${diff} seconds ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    return date.toLocaleTimeString();
  };

  return (
    <DriverLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <MapPin className="h-8 w-8 text-green-600" />
                Location Sharing
              </h1>
              <p className="text-gray-600 mt-1">Share your real-time location with operations</p>
            </div>
            <div className={`px-4 py-2 rounded-full font-medium ${
              locationStatus.isSharing 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700'
            }`}>
              {locationStatus.isSharing ? 'Active' : 'Inactive'}
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center gap-3">
            <XCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Main Control Card */}
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <div className="text-center space-y-6">
            {/* Status Icon */}
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
              locationStatus.isSharing ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              {loading ? (
                <Loader className="h-12 w-12 text-gray-600 animate-spin" />
              ) : (
                <Navigation className={`h-12 w-12 ${
                  locationStatus.isSharing ? 'text-green-600' : 'text-gray-400'
                }`} />
              )}
            </div>

            {/* Status Text */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {locationStatus.isSharing ? 'Location Sharing Active' : 'Location Sharing Inactive'}
              </h2>
              <p className="text-gray-600">
                {locationStatus.isSharing 
                  ? 'Your location is being shared with the operations team every 60 seconds'
                  : 'Start sharing your location to enable live tracking during deliveries'
                }
              </p>
            </div>

            {/* Control Button */}
            {!locationStatus.isSharing ? (
              <button
                onClick={startSharing}
                disabled={loading}
                className="px-8 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
              >
                {loading ? 'Starting...' : 'Start Location Sharing'}
              </button>
            ) : (
              <button
                onClick={stopSharing}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl"
              >
                Stop Location Sharing
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Status</h3>
            </div>
            <p className={`text-2xl font-bold ${
              locationStatus.isSharing ? 'text-green-600' : 'text-gray-400'
            }`}>
              {locationStatus.isSharing ? 'Sharing' : 'Not Sharing'}
            </p>
            <p className="text-sm text-gray-600 mt-1">Current state</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Last Update</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatTime(locationStatus.lastUpdate)}
            </p>
            <p className="text-sm text-gray-600 mt-1">Most recent sync</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="h-5 w-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Updates Sent</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {locationStatus.updateCount}
            </p>
            <p className="text-sm text-gray-600 mt-1">This session</p>
          </div>
        </div>

        {/* Current Location Card */}
        {currentLocation && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-green-600" />
              Current Location
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Latitude</p>
                <p className="font-mono font-semibold text-gray-900">{currentLocation.lat.toFixed(6)}</p>
              </div>
              <div>
                <p className="text-gray-600">Longitude</p>
                <p className="font-mono font-semibold text-gray-900">{currentLocation.lng.toFixed(6)}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-600">Last Updated</p>
                <p className="font-semibold text-gray-900">
                  {new Date(currentLocation.lastUpdated).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Permission Status Card */}
        {permissionStatus === 'denied' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-amber-900 mb-2">Location Permission Required</h3>
                <p className="text-amber-800 text-sm mb-3">
                  Location access is currently denied. To enable location sharing:
                </p>
                <ol className="list-decimal list-inside text-sm text-amber-800 space-y-1 mb-3">
                  <li>Click the lock icon in your browser's address bar</li>
                  <li>Find "Location" in the permissions list</li>
                  <li>Change the setting to "Allow"</li>
                  <li>Refresh this page</li>
                </ol>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <h3 className="font-bold mb-2">How Location Sharing Works</h3>
              <ul className="space-y-1">
                <li>• Your location is automatically updated every 60 seconds</li>
                <li>• The operations team can see your real-time position on their map</li>
                <li>• Location data is only collected while sharing is active</li>
                <li>• You can stop sharing at any time</li>
                <li>• Battery usage is optimized for minimal impact</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DriverLayout>
  );
};

export default DriverLocation;