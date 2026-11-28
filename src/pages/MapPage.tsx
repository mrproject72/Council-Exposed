import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Layer, PathOptions, LeafletMouseEvent, Polygon } from 'leaflet';
import { Locate, Moon, Sun, Search, X } from 'lucide-react';
import { councils, getSeverityColor } from '../data/councils';
import { loadMp, type MpData } from '../services/mp';
import { resolvePostcode, terminatedToastMessage } from '../lib/postcode-resolver';
import type { PostcodeAdmin } from '../lib/postcode-resolver';

type Theme = 'dark' | 'light';

const TILE_URL: Record<Theme, string> = {
  dark: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  light: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
};

interface Selected {
  code: string;
  name: string;
  postcode?: PostcodeAdmin;
  place?: PlaceInfo;
  terminatedNote?: string;
}

interface PlaceInfo {
  name: string;
  type: string | null;
  district: string | null;
  county: string | null;
  region: string | null;
}

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

function pointInRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function pointInRings(x: number, y: number, rings: number[][][]): boolean {
  if (!pointInRing(x, y, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) if (pointInRing(x, y, rings[i])) return false;
  return true;
}

function featureContains(f: GeoJSON.Feature, lon: number, lat: number): boolean {
  const g = f.geometry;
  if (!g) return false;
  if (g.type === 'Polygon') return pointInRings(lon, lat, g.coordinates as number[][][]);
  if (g.type === 'MultiPolygon') return (g.coordinates as number[][][][]).some((poly) => pointInRings(lon, lat, poly));
  return false;
}

function findCouncilAt(
  geo: GeoJSON.FeatureCollection,
  lat: number,
  lon: number,
): GeoJSON.Feature | undefined {
  return geo.features.find((f) => featureContains(f, lon, lat));
}

function featureCenter(f: GeoJSON.Feature): [number, number] | null {
  const g = f.geometry;
  if (!g) return null;
  let minLat = Infinity, minLon = Infinity, maxLat = -Infinity, maxLon = -Infinity;
  const visit = (ring: number[][]) => {
    for (const [lon, lat] of ring) {
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
    }
  };
  if (g.type === 'Polygon') {
    for (const r of g.coordinates as number[][][]) visit(r);
  } else if (g.type === 'MultiPolygon') {
    for (const poly of g.coordinates as number[][][][]) for (const r of poly) visit(r);
  }
  if (!isFinite(minLat)) return null;
  return [(minLat + maxLat) / 2, (minLon + maxLon) / 2];
}

const FlyController = ({ target }: { target: { center: [number, number]; zoom: number } | null }) => {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target.center, target.zoom, { duration: 0.8 });
  }, [target, map]);
  return null;
};

const MapClick = ({
  geo,
  cardFor,
  onPick,
}: {
  geo: GeoJSON.FeatureCollection | null;
  cardFor: (code: string, name: string) => string;
  onPick: (f: GeoJSON.Feature) => void;
}) => {
  useMapEvents({
    click(e) {
      if (!geo) return;
      const f = findCouncilAt(geo, e.latlng.lat, e.latlng.lng);
      if (!f) return;
      const code = String(f.properties?.LAD23CD ?? '');
      const name = String(f.properties?.LAD23NM ?? '');
      onPick(f);
      L.popup().setLatLng(e.latlng).setContent(cardFor(code, name)).openOn(e.target as L.Map);
    },
  });
  return null;
};

const MapPage = () => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [geo, setGeo] = useState<GeoJSON.FeatureCollection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [target, setTarget] = useState<{ center: [number, number]; zoom: number } | null>(null);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [mpData, setMpData] = useState<MpData | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadMp()
      .then((d) => { if (!cancelled) setMpData(d); })
      .catch(() => { if (!cancelled) setMpData(null); });
    return () => { cancelled = true; };
  }, []);

  const mpByCode = useMemo(
    () => new Map(Object.entries(mpData?.data ?? {})),
    [mpData],
  );

  useEffect(() => {
    fetch('/data/lad-boundaries.geojson')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => setGeo(data))
      .catch((e) => setError(`Failed to load council boundaries: ${e.message}`));
  }, []);

  const councilByCode = useMemo(() => {
    const m = new Map<string, (typeof councils)[number]>();
    for (const c of councils) m.set(c.ladCode, c);
    return m;
  }, []);

  const cardFor = (code: string, name: string): string => {
    const c = councilByCode.get(code);
    const rows: string[] = [];
    if (c && c.issues.total > 0) {
      rows.push(
        `<div style="font-size:12px;color:#94a3b8;margin-top:4px">Issues: <span style="color:#e2e8f0">${c.issues.total}</span>${c.issues.critical ? ` <span style="color:#f87171">(${c.issues.critical} critical)</span>` : ''}</div>`,
      );
    }
    if (c && c.population > 0) {
      rows.push(
        `<div style="font-size:12px;color:#94a3b8">Population: <span style="color:#e2e8f0">${c.population.toLocaleString()}</span></div>`,
      );
    }
    const mp = mpByCode.get(code);
    let mpBlock = '';
    if (mp?.mp) {
      const photo = mp.memberId
        ? `<img src="https://members-api.parliament.uk/api/Members/${mp.memberId}/Portrait?cropType=FullSize&webVersion=true" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;background:#334155" />`
        : '';
      const contact = [
        mp.email ? `<div style="font-size:11px;color:#94a3b8">${mp.email}</div>` : '',
        mp.phone ? `<div style="font-size:11px;color:#94a3b8">${mp.phone}</div>` : '',
      ].join('');
      const profile = mp.memberId
        ? `<a href="https://www.theyworkforyou.com/mp/${mp.memberId}/${slug(mp.mp)}/${slug(mp.constituency)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:#34d399;text-decoration:none">TheyWorkForYou</a> · <a href="https://members.parliament.uk/member/${mp.memberId}" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:#34d399;text-decoration:none">Parliament</a>`
        : '';
      mpBlock = `<div style="display:flex;gap:8px;align-items:flex-start;margin-top:8px">${photo}<div><div style="font-size:12px;color:#94a3b8">MP</div><div style="font-size:13px;color:#e2e8f0">${mp.mp}${mp.party ? ` (${mp.party})` : ''}</div><div style="font-size:11px;color:#64748b">${mp.constituency}</div>${contact}${profile ? `<div style="font-size:11px;margin-top:2px">${profile}</div>` : ''}</div></div>`;
    }
    const link = c
      ? `<a href="/council/${c.id}" style="display:inline-block;margin-top:8px;font-size:12px;color:#34d399;text-decoration:none">View dashboard →</a>`
      : '';
    return `<div style="min-width:230px;color:#e2e8f0"><div style="font-weight:700;font-size:14px">${name}</div>${rows.join('')}${mpBlock}${link}</div>`;
  };

  const style = (feature?: GeoJSON.Feature): PathOptions => {
    const code = String(feature?.properties?.LAD23CD ?? '');
    const isSel = selected?.code === code;
    const c = councilByCode.get(code);
    const base = c ? getSeverityColor(c.issues) : '#64748b';
    return {
      fillColor: isSel ? '#10b981' : base,
      fillOpacity: isSel ? 0.5 : 0.55,
      color: isSel ? '#10b981' : theme === 'dark' ? '#e2e8f0' : '#1e293b',
      weight: isSel ? 2.5 : 1.2,
    };
  };

  const onEach = (feature: GeoJSON.Feature, layer: Layer) => {
    const code = String(feature.properties?.LAD23CD ?? '');
    const name = String(feature.properties?.LAD23NM ?? '');
    (layer as L.Path).on({
      mouseover: (e) => {
        (e.target as L.Path).setStyle({ weight: 2, color: '#10b981' });
      },
      mouseout: (e) => {
        (e.target as L.Path).setStyle(style(feature));
      },
      click: (e: LeafletMouseEvent) => {
        const b = (e.target as unknown as Polygon).getBounds();
        const c = b.getCenter();
        setSelected({ code, name });
        setTarget({ center: [c.lat, c.lng], zoom: 10 });
        (e.target as L.Path).openPopup();
      },
    });
    (layer as L.Path).bindTooltip(`<strong>${name}</strong>`, { sticky: true });
    (layer as L.Path).bindPopup(cardFor(code, name));
  };

  const runSearch = async () => {
    const clean = query.trim();
    if (!clean) return;
    setSearching(true);
    setSearchError(null);
    try {
      if (POSTCODE_RE.test(clean)) {
        const r = await resolvePostcode(clean);
        if (!r.ok || r.lat === null || r.lon === null) {
          throw new Error(r.message ?? 'Postcode not found');
        }
        const code = r.admin?.districtCode ?? '';
        const match = geo?.features.find((f) => String(f.properties?.LAD23CD ?? '') === code);
        const name = match ? String(match.properties?.LAD23NM ?? '') : r.admin?.district ?? 'Unknown council';
        setSelected({
          code,
          name,
          postcode: r.admin,
          terminatedNote: r.terminated ? terminatedToastMessage(r) : undefined,
        });
        setTarget({ center: [r.lat, r.lon], zoom: 13 });
        return;
      }

      // Prefer a council-name match, since this is a council map and a place
      // named e.g. "Newham" also exists in Northumberland.
      if (geo) {
        const q = clean.toLowerCase();
        let best: GeoJSON.Feature | undefined;
        let bestScore = 0;
        for (const f of geo.features) {
          const nm = String(f.properties?.LAD23NM ?? '').toLowerCase();
          const score = nm === q ? 3 : nm.startsWith(q) ? 2 : nm.includes(q) ? 1 : 0;
          if (score > bestScore) {
            bestScore = score;
            best = f;
          }
        }
        if (best) {
          const code = String(best.properties?.LAD23CD ?? '');
          const name = String(best.properties?.LAD23NM ?? '');
          setSelected({ code, name });
          const c = featureCenter(best);
          if (c) setTarget({ center: c, zoom: 10 });
          return;
        }
      }

      const res = await fetch(`https://api.postcodes.io/places?q=${encodeURIComponent(clean)}`);
      if (!res.ok) throw new Error(`Place lookup failed (HTTP ${res.status})`);
      const data = await res.json();
      const results = data.result;
      if (!Array.isArray(results) || results.length === 0) {
        throw new Error(`No place found for "${clean}"`);
      }
      const p = results[0];
      const lat = p.latitude;
      const lon = p.longitude;
      if (typeof lat !== 'number' || typeof lon !== 'number') {
        throw new Error(`No coordinates for "${clean}"`);
      }
      const f = geo ? findCouncilAt(geo, lat, lon) : undefined;
      const code = f ? String(f.properties?.LAD23CD ?? '') : '';
      const name = f
        ? String(f.properties?.LAD23NM ?? '')
        : p.district_borough ?? 'Unknown council';
      setSelected({
        code,
        name,
        place: {
          name: p.name_1,
          type: p.local_type ?? null,
          district: p.district_borough ?? null,
          county: p.county_unitary ?? null,
          region: p.region ?? null,
        },
      });
      setTarget({ center: [lat, lon], zoom: 11 });
    } catch (e) {
      setSearchError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  };

  const reset = () => {
    setSelected(null);
    setTarget({ center: [54.5, -2.5], zoom: 6 });
    setQuery('');
    setSearchError(null);
  };

  const selectedCouncil = selected ? councilByCode.get(selected.code) : undefined;

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row">
      <div className="w-full lg:w-96 glass-card border-r border-slate-700/50 overflow-y-auto p-4 lg:h-full">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold">UK Council Map</h2>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all"
            title={theme === 'dark' ? 'Switch to light map' : 'Switch to dark map'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Real council boundaries from ONS. Search a postcode or town, or click a council to inspect it.
        </p>

        <div className="mb-3">
          <label className="block text-xs font-medium text-slate-400 mb-2">Issues by severity</label>
          <div className="flex flex-wrap gap-3">
            {[
              ['#16a34a', 'Minor / none'],
              ['#d97706', 'Moderate'],
              ['#ea580c', 'Major'],
              ['#dc2626', 'Critical'],
            ].map(([color, label]) => (
              <span key={label} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-2 mb-2">
          <input
            type="text"
            placeholder="Postcode or town, e.g. M2 or Manchester"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runSearch();
            }}
            className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={runSearch}
            disabled={searching}
            className="px-3 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 disabled:opacity-50 transition-all"
            title="Search postcode or town"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        {searchError && <p className="text-xs text-red-400 mb-3">{searchError}</p>}

        {selected && (
          <div className="glass-card rounded-lg p-3 mb-4 border border-emerald-500/30">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-100">{selected.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{selected.code || 'no code'}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </div>
            {selected.postcode && (
              <dl className="mt-3 space-y-1 text-xs">
                {selected.postcode.county && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">County</dt>
                    <dd className="text-slate-300 text-right">{selected.postcode.county}</dd>
                  </div>
                )}
                {selected.postcode.ward && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Ward</dt>
                    <dd className="text-slate-300 text-right">{selected.postcode.ward}</dd>
                  </div>
                )}
                {selected.postcode.constituency && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Constituency</dt>
                    <dd className="text-slate-300 text-right">
                      {selected.postcode.constituency}
                    </dd>
                  </div>
                )}
              </dl>
            )}
            {selected.place && (
              <dl className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Place</dt>
                  <dd className="text-slate-300 text-right">
                    {selected.place.name}
                    {selected.place.type ? ` (${selected.place.type})` : ''}
                  </dd>
                </div>
                {selected.place.county && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">County</dt>
                    <dd className="text-slate-300 text-right">{selected.place.county}</dd>
                  </div>
                )}
                {selected.place.region && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Region</dt>
                    <dd className="text-slate-300 text-right">{selected.place.region}</dd>
                  </div>
                )}
              </dl>
            )}
            {selected.terminatedNote && (
              <p className="mt-3 text-[11px] text-amber-400">{selected.terminatedNote}</p>
            )}
            {selectedCouncil ? (
              <Link
                to={`/council/${selectedCouncil.id}`}
                className="mt-3 inline-block text-xs text-emerald-400 hover:text-emerald-300"
              >
                View council dashboard →
              </Link>
            ) : (
              <p className="mt-3 text-[11px] text-slate-500">
                This council is not in our dataset yet.
              </p>
            )}
          </div>
        )}

        <div className="space-y-1 max-h-[40vh] overflow-y-auto">
          {geo?.features.map((f) => {
            const code = String(f.properties?.LAD23CD ?? '');
            const name = String(f.properties?.LAD23NM ?? '');
            const isSel = selected?.code === code;
            return (
              <button
                key={code}
                onClick={() => {
                  setSelected({ code, name });
                  const f = geo?.features.find((x) => String(x.properties?.LAD23CD ?? '') === code);
                  const c = f ? featureCenter(f) : null;
                  if (c) setTarget({ center: c, zoom: 10 });
                }}
                className={`w-full text-left px-3 py-2 rounded-lg border text-sm truncate transition-all ${
                  isSel
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-800/50 text-slate-200 border-slate-700/50 hover:border-slate-600'
                }`}
              >
                {name}
              </button>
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
          <MapContainer
            center={[54.5, -2.5]}
            zoom={6}
            minZoom={5}
            maxBounds={[[49.5, -9.0], [61.0, 2.5]]}
            maxBoundsViscosity={1.0}
            className="h-full w-full"
            zoomControl={true}
          >
            <TileLayer
              key={theme}
              url={TILE_URL[theme]}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <FlyController target={target} />
            <MapClick
              geo={geo}
              cardFor={cardFor}
              onPick={(f) => {
                const code = String(f.properties?.LAD23CD ?? '');
                const name = String(f.properties?.LAD23NM ?? '');
                setSelected({ code, name });
                const c = featureCenter(f);
                if (c) setTarget({ center: c, zoom: 10 });
              }}
            />
            {geo && (
              <GeoJSON
                key={theme}
                data={geo as any}
                style={style}
                onEachFeature={onEach}
              />
            )}
          </MapContainer>
        )}

        <div className="absolute top-4 right-4 z-[1000]">
          <button
            onClick={reset}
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
