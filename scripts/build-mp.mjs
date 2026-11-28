// Build public/data/mp.json: current MP + party per council.
// Run: node scripts/build-mp.mjs
//
// Sources (both key-free):
//  - ONS LAD centroids (LONG/LAT) from the BGC boundary service.
//  - ONS Westminster constituencies (July 2024, UK BGC) GeoJSON for council -> constituency
//    (local point-in-polygon).
//  - members-api.parliament.uk /Location/Constituency/Search for the current MP.
// No fallback: councils with no match are omitted (UI shows "not available").

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const LAD_SERVICE = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Local_Authority_Districts_December_2023_Boundaries_UK_BGC/FeatureServer/0/query';
const CON_SERVICE = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Westminster_Parliamentary_Constituencies_July_2024_Boundaries_UK_BGC/FeatureServer/0/query';
const MEMBERS_API = 'https://members-api.parliament.uk/api/Location/Constituency/Search';
const API = 'https://members-api.parliament.uk/api';

async function json(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'CouncilWatch/1.0' } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.json();
}

function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inRings(x, y, rings) {
  if (!inRing(x, y, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) if (inRing(x, y, rings[i])) return false;
  return true;
}
function contains(g, lon, lat) {
  if (g.type === 'Polygon') return inRings(lon, lat, g.coordinates);
  if (g.type === 'MultiPolygon') return g.coordinates.some((p) => inRings(lon, lat, p));
  return false;
}

const ladParams = new URLSearchParams({ where: '1=1', outFields: 'LAD23CD,LAD23NM,LONG,LAT', returnGeometry: 'false', f: 'json' });
const councils = (await json(`${LAD_SERVICE}?${ladParams}`)).features.map((f) => f.attributes);

const conParams = new URLSearchParams({ where: '1=1', outFields: 'PCON24CD,PCON24NM', f: 'geojson', maxAllowableOffset: '0.01' });
const conGeo = await json(`${CON_SERVICE}?${conParams}`);

async function currentMp(name) {
  const p = new URLSearchParams({ searchText: name, House: '1' });
  const j = await json(`${MEMBERS_API}?${p}`);
  const rep = j.items?.[0]?.value?.currentRepresentation?.member?.value;
  if (!rep) return null;
  let portraitUrl = '';
  let email = '';
  let phone = '';
  if (rep.id) {
    try {
      const pj = await json(`${API}/Members/${rep.id}/PortraitUrl`);
      portraitUrl = typeof pj === 'string' ? pj : pj?.value ?? '';
    } catch {
      portraitUrl = '';
    }
    try {
      const cj = await json(`${API}/Members/${rep.id}/Contact`);
      const first = Array.isArray(cj) ? cj[0] : cj?.value?.[0];
      email = first?.email ?? '';
      phone = first?.phone ?? '';
    } catch {
      email = '';
      phone = '';
    }
  }
  return { mp: rep.nameDisplayAs, party: rep.latestParty?.name ?? '', memberId: rep.id, portraitUrl, email, phone };
}

const out = {};
let ok = 0;
const queue = councils.slice();
const CONCURRENCY = 10;
async function worker() {
  while (queue.length) {
    const c = queue.shift();
    const f = conGeo.features.find((ft) => contains(ft.geometry, c.LONG, c.LAT));
    if (!f) continue;
    const name = f.properties.PCON24NM;
    try {
      const mp = await currentMp(name);
      if (!mp || !mp.mp) continue;
      out[c.LAD23CD] = { constituency: name, mp: mp.mp, party: mp.party, memberId: mp.memberId, portraitUrl: mp.portraitUrl, email: mp.email, phone: mp.phone };
      ok++;
    } catch {
      // skip; no fallback
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

fs.writeFileSync(path.join(ROOT, 'public', 'data', 'mp.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  source: { url: 'https://members-api.parliament.uk/', publisher: 'UK Parliament', dateAccessed: new Date().toISOString() },
  data: out,
}));
console.log(`mp.json: ${ok}/${councils.length} councils matched`);