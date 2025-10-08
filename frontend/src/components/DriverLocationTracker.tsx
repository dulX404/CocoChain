import { useEffect, useRef } from 'react';
import axios from 'axios';

const getToken = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user).token : null;
};

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const DriverLocationTracker = () => {
  const intervalRef = useRef<number | null>(null); // CHANGED THIS LINE

  const sendLocation = async () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            await api.post('/driver-location/update', {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
            console.log('Location updated');
          } catch (err) {
            console.error('Failed to update location:', err);
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  };

  useEffect(() => {
    sendLocation();
    intervalRef.current = window.setInterval(sendLocation, 60000); // CHANGED: added window.

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return null;
};

export default DriverLocationTracker;