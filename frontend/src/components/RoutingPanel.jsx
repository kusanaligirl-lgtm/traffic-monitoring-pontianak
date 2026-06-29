import React, { useState } from 'react';

const RoutingPanel = () => {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [routeResult, setRouteResult] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!origin || !destination) return;
    
    setIsSearching(true);
    
    // Mock pencarian rute alternatif
    setTimeout(() => {
      setIsSearching(false);
      setRouteResult({
        status: 'success',
        primaryMacet: true,
        eta: '18 min',
        distance: '4.2 km',
        steps: [
          'Jalan Gajah Mada (Lancar)',
          'Simpang Lima (MACET - Dialihkan)',
          'Jalan Ahmad Yani (Alternatif)'
        ]
      });
    }, 1500);
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 shadow-lg">
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clipRule="evenodd" />
        </svg>
        Cari Rute Alternatif
      </h2>
      
      <form onSubmit={handleSearch} className="space-y-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Titik Asal</label>
          <input 
            type="text" 
            placeholder="Contoh: Stasiun Poncol"
            className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 transition"
            value={origin}
            onChange={e => setOrigin(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Tujuan</label>
          <input 
            type="text" 
            placeholder="Contoh: Simpang Lima"
            className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 transition"
            value={destination}
            onChange={e => setDestination(e.target.value)}
          />
        </div>
        
        <button 
          type="submit" 
          disabled={isSearching}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2 rounded shadow transition flex justify-center items-center h-10"
        >
          {isSearching ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            'Cari Rute'
          )}
        </button>
      </form>

      {/* Mock Result */}
      {routeResult && (
        <div className="mt-4 p-3 bg-gray-800 rounded-lg border border-gray-700 animate-fade-in-up">
          {routeResult.primaryMacet && (
            <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-400 text-xs p-2 rounded mb-3 flex items-start gap-2">
              <span className="text-base">⚠️</span>
              <p>Rute utama terdeteksi macet. Mengalihkan ke jalur alternatif hijau.</p>
            </div>
          )}
          
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-gray-400 text-xs">Estimasi Waktu</p>
              <p className="text-emerald-400 font-bold text-xl">{routeResult.eta}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-xs">Jarak Tempuh</p>
              <p className="text-white font-semibold">{routeResult.distance}</p>
            </div>
          </div>
          
          <div className="space-y-2 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
             <ul className="text-sm text-gray-300 list-disc list-inside">
               {routeResult.steps.map((step, idx) => (
                 <li key={idx} className={step.includes('MACET') ? 'text-red-400 line-through' : 'text-emerald-400'}>
                   <span className="text-gray-300">{step}</span>
                 </li>
               ))}
             </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutingPanel;
