import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import { Map, ZoomIn, ZoomOut, Locate, Info, TrendingUp, Users, PoundSterling, AlertTriangle } from 'lucide-react';
import { councils, Council, getSeverityColor, getSeverityLabel } from '../data/councils';
import { sampleReports } from '../data/community';

interface MapPageProps {
  onSelectCouncil: (id: string) => void;
}

const MapController = ({ center, zoom }: { center: [number, number]; zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
};

const MapPage = ({ onSelectCouncil }: MapPageProps) => {
  const [selectedCouncil, setSelectedCouncil] = useState<Council | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([54.5, -2.5]);
  const [mapZoom, setMapZoom] = useState(6);
  const [filter, setFilter] = useState<'all' | 'critical' | 'major'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCouncils = councils.filter(c => {
    if (searchTerm && !c.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (filter === 'critical') return c.issues.critical > 50;
    if (filter === 'major') return c.issues.total > 300;
    return true;
  });

  const handleCouncilClick = (council: Council) => {
    setSelectedCouncil(council);
    onSelectCouncil(council.id);
    setMapCenter(council.boundaryCenter);
    setMapZoom(10);
  };

  const getMarkerSize = (council: Council) => {
    const base = Math.sqrt(council.population / 10000) * 3;
    return Math.max(8, Math.min(30, base));
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <div className="w-full lg:w-96 glass-card border-r border-slate-700/50 overflow-y-auto p-4 lg:h-full">
        <div className="mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Map className="w-5 h-5 text-emerald-400" />
            UK Council Map
          </h2>
          
          {/* Search */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search councils..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-4">
            {(['all', 'critical', 'major'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === f
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {f === 'all' ? 'All' : f === 'critical' ? '🔴 Critical' : '🟠 High Volume'}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="glass-card rounded-lg p-3 mb-4">
            <p className="text-xs text-slate-400 mb-2 font-medium">Severity Scale:</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-3 rounded-full bg-gradient-to-r from-green-500 via-amber-500 to-red-500" />
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>Low Risk</span>
              <span>Critical</span>
            </div>
          </div>
        </div>

        {/* Council List */}
        <div className="space-y-2">
          {filteredCouncils.map((council) => (
            <button
              key={council.id}
              onClick={() => handleCouncilClick(council)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selectedCouncil?.id === council.id
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getSeverityColor(council.issues) }}
                  />
                  <span className="text-sm font-medium truncate">{council.name.replace(' Council', '').replace(' City', '')}</span>
                </div>
                <span className="text-xs text-slate-500">{council.issues.total} issues</span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                <span>📍 {council.region}</span>
                <span>💰 +{council.councilTax.percentageChange}%</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          className="h-full w-full"
          zoomControl={false}
        >
          <MapController center={mapCenter} zoom={mapZoom} />
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          
          {filteredCouncils.map((council) => (
            <CircleMarker
              key={council.id}
              center={council.boundaryCenter}
              radius={getMarkerSize(council)}
              pathOptions={{
                color: getSeverityColor(council.issues),
                fillColor: getSeverityColor(council.issues),
                fillOpacity: 0.6,
                weight: 2,
              }}
              eventHandlers={{
                click: () => handleCouncilClick(council),
              }}
            >
              <Tooltip>
                <div className="text-xs">
                  <strong>{council.name.replace(' Council', '')}</strong><br />
                  Issues: {council.issues.total} | Tax: +{council.councilTax.percentageChange}%
                </div>
              </Tooltip>
              <Popup>
                <div className="text-sm min-w-[200px]">
                  <h3 className="font-bold text-base mb-1">{council.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">{council.region} • {council.type}</p>
                  <div className="space-y-1">
                    <p><strong>MP:</strong> {council.mp} ({council.mpParty})</p>
                    <p><strong>Population:</strong> {council.population.toLocaleString()}</p>
                    <p><strong>Council Tax (Band D):</strong> £{council.councilTax.bandD}</p>
                    <p><strong>Tax Rise:</strong> <span className="text-red-600">+{council.councilTax.percentageChange}%</span></p>
                    <p><strong>Total Budget:</strong> £{(council.budget.total / 1000000).toFixed(0)}M</p>
                    <p><strong>Issues:</strong> {council.issues.total} ({council.issues.critical} critical)</p>
                  </div>
                  <Link 
                    to={`/council/${council.id}`}
                    className="inline-block mt-2 px-3 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700"
                  >
                    View Full Details →
                  </Link>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        {/* Map Controls Overlay */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
          <button
            onClick={() => { setMapCenter([54.5, -2.5]); setMapZoom(6); }}
            className="p-2 glass-card rounded-lg hover:bg-slate-700 transition-all"
            title="Reset view"
          >
            <Locate className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Council Info Panel */}
        {selectedCouncil && (
          <div className="absolute bottom-4 left-4 right-4 lg:left-4 lg:right-auto lg:w-96 z-[1000]">
            <div className="glass-card rounded-xl p-4 border border-slate-700/50">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">{selectedCouncil.name}</h3>
                  <p className="text-sm text-slate-400">{selectedCouncil.region} • {selectedCouncil.constituency}</p>
                </div>
                <button 
                  onClick={() => setSelectedCouncil(null)}
                  className="text-slate-500 hover:text-slate-300"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-slate-800/50 rounded-lg p-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
                    <AlertTriangle className="w-3 h-3" /> Severity
                  </div>
                  <div className="font-semibold text-sm" style={{ color: getSeverityColor(selectedCouncil.issues) }}>
                    {getSeverityLabel(selectedCouncil.issues)}
                  </div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
                    <TrendingUp className="w-3 h-3" /> Tax Rise
                  </div>
                  <div className="font-semibold text-sm text-red-400">
                    +{selectedCouncil.councilTax.percentageChange}%
                  </div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
                    <PoundSterling className="w-3 h-3" /> Budget
                  </div>
                  <div className="font-semibold text-sm">
                    £{(selectedCouncil.budget.total / 1000000000).toFixed(1)}B
                  </div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-2">
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
                    <Users className="w-3 h-3" /> Reports
                  </div>
                  <div className="font-semibold text-sm">
                    {selectedCouncil.issues.total}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-slate-400 mb-1">MP: <span className="text-slate-200">{selectedCouncil.mp}</span> ({selectedCouncil.mpParty})</p>
                <p className="text-xs text-slate-400">Council Tax Band D: <span className="text-slate-200">£{selectedCouncil.councilTax.bandD}/year</span></p>
              </div>

              <Link
                to={`/council/${selectedCouncil.id}`}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-all text-sm font-medium"
              >
                <Info className="w-4 h-4" />
                Full Council Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapPage;
