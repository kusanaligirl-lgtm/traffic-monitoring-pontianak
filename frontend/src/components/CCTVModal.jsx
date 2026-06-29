import React from 'react';

const CCTVModal = ({ cctv, onClose }) => {
  const isYouTube = cctv.stream_url && (cctv.stream_url.includes('youtube.com') || cctv.stream_url.includes('youtu.be'));

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[999] flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl animate-fade-in-up flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3.5 border-b border-gray-800 bg-gray-950/80">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">
                CCTV LIVE: {cctv.name} <span className="text-xs font-normal text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800 ml-2">Pontianak</span>
              </h2>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-full w-8 h-8 flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* Video Area with Computer Vision HUD Overlay */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden group">
          
          {/* 1. Video Player - Real YOLOv8 MJPEG Stream */}
          <img 
            className="w-full h-full object-contain z-0 pointer-events-auto"
            src={`http://${window.location.hostname}:8000/api/v1/traffic/stream/${cctv.id}`}
            alt={`CCTV Live ${cctv.name}`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://via.placeholder.com/640x360.png?text=Menghubungkan+ke+Kamera...";
            }}
          />

          {/* 2. Visual ROI Polygon Overlay (Opsional) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Hanya gambar batas ROI yang tipis, karena YOLO sudah menggambar box di backend */}
            <polygon 
              points="15,45 85,45 95,90 5,90" 
              fill="rgba(234, 179, 8, 0.05)" 
              stroke="rgba(234, 179, 8, 0.4)" 
              strokeWidth="0.5" 
              strokeDasharray="2,2" 
            />
            <text x="17" y="49" fill="rgba(234, 179, 8, 0.6)" fontSize="2" fontFamily="monospace" fontWeight="bold">
              [ ROI ZONE 01 ]
            </text>
          </svg>

          {/* 3. Sleek AI HUD Overlay (Top Left) */}
          <div className="absolute top-3 left-3 bg-gray-950/80 backdrop-blur-md border border-gray-700/80 rounded-lg p-2.5 font-mono text-xs z-10 shadow-xl pointer-events-none max-w-xs">
            <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-gray-800">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> YOLOv8 DETECTOR
              </span>
              <span className="text-gray-400 text-[10px]">LIVE HUD</span>
            </div>
            
            <div className="flex justify-between items-center gap-4 py-0.5">
              <span className="text-gray-400">KENDARAAN ANTRE:</span>
              <span className={`font-bold text-base ${
                cctv.status === 'MACET' ? 'text-red-400 animate-pulse' : 
                cctv.status === 'MODERATE' ? 'text-yellow-400' : 'text-emerald-400'
              }`}>{cctv.vehicle_count} unit</span>
            </div>
          </div>
          
          {/* 4. Status Badge (Top Right) */}
          <div className={`absolute top-3 right-3 px-3 py-1 rounded-lg border backdrop-blur-md text-xs font-bold z-10 pointer-events-none shadow-lg ${
            cctv.status === 'MACET' ? 'bg-red-950/80 border-red-500/80 text-red-400' : 
            cctv.status === 'MODERATE' ? 'bg-yellow-950/80 border-yellow-500/80 text-yellow-400' : 
            'bg-emerald-950/80 border-emerald-500/80 text-emerald-400'
          }`}>
            STATUS: {cctv.status || 'UNKNOWN'}
          </div>
        </div>

        {/* Footer Stats Dashboard */}
        <div className="grid grid-cols-3 divide-x divide-gray-800 bg-gray-950/90 border-t border-gray-800">
          <div className="p-3.5 text-center">
            <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 font-semibold">Kepadatan Antrean ROI</p>
            <p className="text-lg font-bold text-white">{cctv.vehicle_count > 40 ? '> 70% (Padat)' : cctv.vehicle_count > 25 ? '40-70% (Sedang)' : '< 40% (Normal/Sepi)'}</p>
          </div>
          <div className="p-3.5 text-center">
            <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 font-semibold">Rekomendasi Rute</p>
            <p className={`text-sm font-semibold mt-0.5 ${cctv.status === 'MACET' ? 'text-red-400' : 'text-emerald-400'}`}>
              {cctv.status === 'MACET' ? '⚠️ HINDARI SIMPANG INI' : '✅ JALUR AMAN DILEWATI'}
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 font-semibold">Lokasi Kamera</p>
            <p className="text-xs font-mono mt-1 text-blue-400 truncate px-2">{cctv.name}, Pontianak</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CCTVModal;
