import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, GeoJSON, Tooltip, useMap } from 'react-leaflet';
import type { Layer, PathOptions } from 'leaflet';
import { Locate, Info } from 'lucide-react';

type Metric = 'critical' | 'taxRise' | 'spending';

const METRIC_LABELS: Record<Metric, string> = {
  critical: 'Critical issues',
  taxRise: 'Council tax rise %',
  spending: 'Spending per capita',
};

// Metric values are populated by ingestion (council tax, spending) and the
// reporting backend (critical issues). Until a source is live, hasData is false
// and the council renders as "no data" rather than a fabricated value.
interface MetricValue {
  value: number | null;
  hasData: boolean;
}

function getMetric(_code: string, _name: string, _metric: Metric): MetricValue {
  return { value: null, hasData: false };
}

// Green (low) to red (high) for values that exist; slate for no data.
function colorFor(mv: MetricValue): string {
  if (!mv.hasData || mv.value === null) return '#475569';
  const v = mv.value;
  if (v >= 8) return '#dc2626';
  if (v >= 5) return '#ea580c';
  if (v >= 3) return '#d97706';
  if (v >= 1) return '#65a30d';
  return '#16a34a';
}

const MapController = ({ bounds }: { bounds: [[number, number], [number, number]] | null }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [16, 16] });
  }, [bounds, map]);
  return null;
};

const MapPage = () => {
  const [metric, setMetric] = useState<Metric>('critical');
  const [geo, setGeo] = useState<GeoJSON.FeatureCollection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/data/lad-boundaries.geojson')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => setGeo(data))
      .catch((e) => setError(`Failed to load council boundaries: ${e.message}`));
  }, []);

  const filtered = useMemo(() => {
    if (!geo) return null;
    if (!search.trim()) return geo;
    const q = search.toLowerCase();
    return {
      ...geo,
      features: geo.features.filter((f) =>
        String(f.properties?.LAD23NM ?? '').toLowerCase().includes(q)
      ),
    };
  }, [geo, search]);

  const style = (feature?: GeoJSON.Feature): PathOptions => {
    const code = String(feature?.properties?.LAD23CD ?? '');
    const name = String(feature?.properties?.LAD23NM ?? '');
    const mv = getMetric(code, name, metric);
    return {
      fillColor: colorFor(mv),
      fillOpacity: 0.7,
      color: '#0f172a',
      weight: 0.6,
    };
  };

  const onEach = (feature: GeoJSON.Feature, layer: Layer) => {
    const code = String(feature.properties?.LAD23CD ?? '');
    const name = String(feature.properties?.LAD23NM ?? '');
    const mv = getMetric(code, name, metric);
    (layer as L.Path).on({
      mouseover: (e) => {
        const t = e.target as L.Path;
        t.setStyle({ weight: 2, color: '#e2e8f0', fillOpacity: 0.85 });
      },
      mouseout: (e) => {
        (e.target as L.Path).setStyle(style(feature));
      },
    });
    (layer as L.Path).bindTooltip(
      `<strong>${name}</strong><br/>${METRIC_LABELS[metric]}: ${
        mv.hasData && mv.value !== null ? mv.value : 'no data yet'
      }`,
      { sticky: true }
    );
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row">
      <div className="w-full lg:w-96 glass-card border-r border-slate-700/50 overflow-y-auto p-4 lg:h-full">
        <h2 className="text-xl font-bold mb-2">UK Council Map</h2>
        <p className="text-xs text-slate-400 mb-4">
          Real council boundaries from ONS, all 361 UK local authorities including the 32
          London boroughs.
        </p>

        <div className="mb-4">
          <label className="block text-xs font-medium text-slate-400 mb-2">Colour by</label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(METRIC_LABELS) as Metric[]).map((m) => (
              <button
                key={m}
                onClick={() => setMetric(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  metric === m
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {METRIC_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-lg p-3 mb-4 border border-amber-500/20">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-300">
              Boundaries are real. Metric data is being ingested: council tax rise (England)
              and the reporting backend for critical issues are the next steps. Councils show
              "no data" until their source is live.
            </p>
          </div>
        </div>

        <input
          type="text"
          placeholder="Search councils..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500 mb-4"
        />

        <div className="space-y-1 max-h-[40vh] overflow-y-auto">
          {filtered?.features.map((f) => {
            const code = String(f.properties?.LAD23CD ?? '');
            const name = String(f.properties?.LAD23NM ?? '');
            const mv = getMetric(code, name, metric);
            return (
              <div
                key={code}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50"
              >
                <span className="text-sm text-slate-200 truncate">{name}</span>
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0 ml-2"
                  style={{ backgroundColor: colorFor(mv) }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 relative">
        {error ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="glass-card rounded-xl p-6 text-center max-w-md">
              <p className="text-red-400 text-sm mb-2">Map data failed to load</p>
              <p className="text-slate-400 text-xs">{error}</p>
            </div>
          </div>
        ) : (
          <MapContainer center={[54.5, -2.5]} zoom={6} className="h-full w-full" zoomControl={true}>
            <MapController bounds={null} />
            {filtered && (
              <GeoJSON key={metric + search} data={filtered as any} style={style} onEachFeature={onEach} />
            )}
          </MapContainer>
        )}

        <div className="absolute top-4 right-4 z-[1000]">
          <button
            onClick={() => setSearch('')}
            className="p-2 glass-card rounded-lg hover:bg-slate-700 transition-all"
            title="Reset view"
          >
            <Locate className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapPage;