#!/usr/bin/env node
// Fetch ONS Local Authority District boundaries (generalized) and write a
// GeoJSON file for the map. Run: node scripts/build-boundaries.mjs
//
// Source: ONS Open Geography, LAD Dec 2023 UK BGC (Generalised ~20m, clipped).
// BGC is used rather than BUC (Ultra generalised ~500m) because BUC collapses
// each council to a handful of points (Newham has 9 total), which renders as
// meaningless triangles with gaps. maxAllowableOffset=0.0005 (~50m) keeps the
// shapes recognisable at ~4.7 MB for all 361 UK LADs.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const URL =
  'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Local_Authority_Districts_December_2023_Boundaries_UK_BGC/FeatureServer/0/query' +
  '?where=1%3D1&outFields=LAD23CD%2CLAD23NM&f=geojson&maxAllowableOffset=0.0005&resultRecordCount=0';

const OUT = path.join(__dirname, '..', 'public', 'data', 'lad-boundaries.geojson');

async function main() {
  const res = await fetch(URL, { headers: { 'User-Agent': 'CouncilWatch-build' } });
  if (!res.ok) {
    console.error(`Fetch failed: HTTP ${res.status}`);
    process.exit(1);
  }
  const geo = await res.json();
  if (geo.type !== 'FeatureCollection' || !Array.isArray(geo.features) || geo.features.length === 0) {
    console.error('Unexpected payload: not a non-empty FeatureCollection');
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(geo));

  // Lightweight council list (code + name) for search dropdowns, kept in sync
  // with the boundary file so the two never drift.
  const refs = geo.features
    .map((f) => ({ code: f.properties.LAD23CD, name: f.properties.LAD23NM }))
    .sort((a, b) => a.name.localeCompare(b.name));
  fs.writeFileSync(
    path.join(__dirname, '..', 'public', 'data', 'councils.json'),
    JSON.stringify(refs),
  );

  const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
  console.log(`Wrote ${geo.features.length} LAD boundaries to ${OUT} (${kb} KB)`);
}

main().catch((err) => {
  console.error('Build failed:', err.message);
  process.exit(1);
});