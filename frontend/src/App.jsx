import React, { useState, useEffect } from 'react';
import TrafficMap from './components/TrafficMap';
import RoutingPanel from './components/RoutingPanel';
import CCTVModal from './components/CCTVModal';
import axios from 'axios';

function App() {
  const [intersections, setIntersections] = useState([]);
  const [selectedCctv, setSelectedCctv] = useState(null);

  // Fetch initial status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const host = window.location.hostname;
        const response = await axios.get(`http://${host}:8000/api/v1/traffic/status`);
        setIntersections(response.data);
      } catch (error) {
        console.error("Error fetching initial status. Make sure backend is running.", error);
      }
    };
    fetchStatus();
  }, []);

  // Setup WebSocket for realtime updates
  useEffect(() => {
    const host = window.location.hostname;
    const ws = new WebSocket(`ws://${host}:8000/ws/traffic`);
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'TRAFFIC_UPDATE') {
        const updates = message.data;
        
        setIntersections(prev => {
          const newIntersections = [...prev];
          updates.forEach(update => {
            const index = newIntersections.findIndex(i => i.id === update.cctv_id);
            if (index !== -1) {
              newIntersections[index] = { ...newIntersections[index], ...update };
            }
          });
          return newIntersections;
        });

        // Update selected CCTV stats if it is currently open in modal
        setSelectedCctv(prev => {
          if (prev) {
            const update = updates.find(u => u.cctv_id === prev.id);
            if (update) {
              return { ...prev, ...update };
            }
          }
          return prev;
        });
      }
    };

    return () => ws.close();
  }, []);

  return (
    <div className="flex h-screen bg-gray-900 text-white font-sans overflow-hidden">
      {/* Sidebar / Routing Panel */}
      <div className="w-96 bg-gray-800 shadow-xl z-20 flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            Smart Traffic Monitor
          </h1>
          <p className="text-gray-400 text-sm mt-2">Real-time CCTV & Routing System</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <RoutingPanel />
          
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4 border-b border-gray-700 pb-2">Status Persimpangan</h2>
            <div className="space-y-3">
              {intersections.map(intersection => (
                <div 
                  key={intersection.id} 
                  className={`p-3 rounded-lg border cursor-pointer hover:bg-gray-700 transition ${
                    intersection.status === 'MACET' ? 'border-red-500 bg-red-900/20' : 
                    intersection.status === 'MODERATE' ? 'border-yellow-500 bg-yellow-900/20' : 
                    'border-emerald-500 bg-emerald-900/20'
                  }`}
                  onClick={() => setSelectedCctv(intersection)}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{intersection.name}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      intersection.status === 'MACET' ? 'bg-red-500/20 text-red-400' : 
                      intersection.status === 'MODERATE' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {intersection.status || 'UNKNOWN'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Kendaraan Antre (ROI): {intersection.vehicle_count || 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative">
        <TrafficMap 
          intersections={intersections} 
          onMarkerClick={(cctv) => setSelectedCctv(cctv)} 
        />
        
        {/* Legend */}
        <div className="absolute bottom-6 right-6 bg-gray-800/90 backdrop-blur p-4 rounded-xl shadow-lg z-[400] border border-gray-700">
          <h3 className="font-semibold text-sm mb-2">Indikator Lalu Lintas</h3>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-sm text-gray-300">Lancar (&lt;25)</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-sm text-gray-300">Sedang (25-40)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm text-gray-300">Macet (&gt;40)</span>
          </div>
        </div>
      </div>

      {/* CCTV Modal */}
      {selectedCctv && (
        <CCTVModal cctv={selectedCctv} onClose={() => setSelectedCctv(null)} />
      )}
    </div>
  );
}

export default App;
