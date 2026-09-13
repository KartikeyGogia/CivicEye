import React, { useState, useEffect, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Compass, AlertCircle, CheckCircle2 } from 'lucide-react';

// Custom modern SVG marker for clean cross-browser rendering
const createCustomMarker = (color = '#0284c7') => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid #ffffff;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: 10px;
        height: 10px;
        background-color: #ffffff;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// Component to handle map clicks
const LocationMarkerListener = ({ position, onLocationChange }) => {
  useMapEvents({
    click(e) {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
};

// Component to pan map when position changes programmatically
const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom() > 14 ? map.getZoom() : 15, {
        animate: true,
      });
    }
  }, [center, map]);
  return null;
};

const MapPicker = ({
  latitude,
  longitude,
  address,
  onLocationChange,
  onAddressChange,
}) => {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [geoSuccess, setGeoSuccess] = useState(null);

  // Default to San Francisco center if not yet selected
  const currentLat = latitude !== undefined && latitude !== '' ? parseFloat(latitude) : 37.7749;
  const currentLng = longitude !== undefined && longitude !== '' ? parseFloat(longitude) : -122.4194;
  const hasSelectedPosition =
    latitude !== undefined &&
    latitude !== '' &&
    longitude !== undefined &&
    longitude !== '';

  const markerIcon = useMemo(() => createCustomMarker('#0284c7'), []);

  // Fetch address via reverse geocoding
  const fetchAddress = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en',
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.display_name && onAddressChange) {
          onAddressChange(data.display_name);
        }
      }
    } catch (err) {
      console.warn('Reverse geocode lookup failed:', err.message);
    }
  };

  const handlePositionSelected = (lat, lng) => {
    const fixedLat = parseFloat(lat.toFixed(6));
    const fixedLng = parseFloat(lng.toFixed(6));
    onLocationChange(fixedLat, fixedLng);
    setGeoError(null);
    setGeoSuccess('Location pinned on map.');
    fetchAddress(fixedLat, fixedLng);
  };

  // Option 1: Browser GPS Geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);
    setGeoSuccess(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        const { latitude: lat, longitude: lng } = pos.coords;
        handlePositionSelected(lat, lng);
        setGeoSuccess('Current GPS location captured successfully.');
      },
      (err) => {
        setGeoLoading(false);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setGeoError(
              'Location permission was denied. You can still select your location manually by clicking anywhere on the map.'
            );
            break;
          case err.POSITION_UNAVAILABLE:
            setGeoError('Location information is currently unavailable.');
            break;
          case err.TIMEOUT:
            setGeoError('Location request timed out. Please try clicking on the map.');
            break;
          default:
            setGeoError('An unknown error occurred while retrieving your location.');
            break;
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  return (
    <div className="space-y-4">
      {/* Location Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Compass className="w-4 h-4 text-civic-600 shrink-0" />
          <span>Click anywhere on the map or use your device GPS.</span>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={geoLoading}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-civic-700 bg-white border border-civic-200 hover:bg-civic-50 rounded-lg transition shadow-sm disabled:opacity-60"
        >
          <Navigation
            className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`}
          />
          {geoLoading ? 'Detecting GPS...' : 'Use Current Location'}
        </button>
      </div>

      {/* Geolocation feedback alerts */}
      {geoError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {geoSuccess && !geoError && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{geoSuccess}</span>
        </div>
      )}

      {/* Interactive Leaflet Map */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm h-72 sm:h-80 w-full z-0">
        <MapContainer
          center={[currentLat, currentLng]}
          zoom={hasSelectedPosition ? 15 : 12}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarkerListener
            position={[currentLat, currentLng]}
            onLocationChange={handlePositionSelected}
          />
          {hasSelectedPosition && (
            <>
              <Marker
                position={[currentLat, currentLng]}
                icon={markerIcon}
                draggable={true}
                eventHandlers={{
                  dragend: (e) => {
                    const marker = e.target;
                    const pos = marker.getLatLng();
                    handlePositionSelected(pos.lat, pos.lng);
                  },
                }}
              />
              <MapRecenter center={[currentLat, currentLng]} />
            </>
          )}
        </MapContainer>
      </div>

      {/* Coordinates & Human-Readable Address Display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Latitude & Longitude
          </label>
          <div className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-mono text-slate-700 border border-slate-200">
            {hasSelectedPosition
              ? `${currentLat.toFixed(6)}, ${currentLng.toFixed(6)}`
              : 'No coordinates pinned yet'}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Approximate Address / Landmark
          </label>
          <input
            type="text"
            value={address || ''}
            onChange={(e) => onAddressChange && onAddressChange(e.target.value)}
            placeholder="e.g., Intersection of 5th & Market St"
            className="w-full px-3 py-2 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-civic-500 text-slate-700"
          />
        </div>
      </div>
    </div>
  );
};

export default MapPicker;
