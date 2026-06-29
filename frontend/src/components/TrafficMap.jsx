import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix untuk masalah icon Leaflet bawaan
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Komponen untuk update center peta jika diperlukan
function ChangeView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

const TrafficMap = ({ intersections, onMarkerClick }) => {
  // Koordinat tengah Pontianak sebagai default
  const defaultCenter = [-0.0335, 109.3430]; 
  const defaultZoom = 14;

  const createCustomIcon = (status) => {
    let color = '#10b981'; // emerald-500
    if (status === 'MACET') color = '#ef4444'; // red-500
    if (status === 'MODERATE') color = '#eab308'; // yellow-500

    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5); animation: pulse 2s infinite;"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  };

  return (
    <div className="w-full h-full relative z-0">
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(0, 0, 0, 0); }
          100% { box-shadow: 0 0 0 0 rgba(0, 0, 0, 0); }
        }
      `}</style>
      <MapContainer 
        center={defaultCenter} 
        zoom={defaultZoom} 
        style={{ width: '100%', height: '100%' }}
        className="z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {intersections.map(intersection => (
          <Marker 
            key={intersection.id}
            position={[intersection.latitude, intersection.longitude]}
            icon={createCustomIcon(intersection.status)}
            eventHandlers={{
              click: () => onMarkerClick(intersection),
            }}
          >
            <Popup className="custom-popup">
              <div className="text-gray-900 font-sans">
                <h3 className="font-bold text-lg">{intersection.name}</h3>
                <p className="text-sm my-1">Status: <strong className={
                  intersection.status === 'MACET' ? 'text-red-600' : 
                  intersection.status === 'MODERATE' ? 'text-yellow-600' : 'text-emerald-600'
                }>{intersection.status || 'UNKNOWN'}</strong></p>
                <p className="text-sm">Kendaraan: {intersection.vehicle_count || 0}</p>
                <button 
                  className="mt-2 w-full bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700 transition"
                  onClick={() => onMarkerClick(intersection)}
                >
                  Lihat CCTV
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default TrafficMap;
