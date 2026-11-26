#!/usr/bin/env node
// Fetch ONS Local Authority District boundaries (generalized) and write a
// GeoJSON file for the map. Run: node scripts/build-boundaries.mjs
//
// Source: ONS Open Geography, LAD Dec 2023 UK BUC (clipped). Generalized with
// maxAllowableOffset to keep the file small (~176 KB for all 361 UK LADs).

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const URL =
  'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Local_Authority_Districts_December_2023_Boundaries_UK_BUC/FeatureServer/0/query' +
  '?where=1%3D1&outFields=LAD23CD%2CLAD23NM&f=geojson&maxAllowableOffset=0.02&resultRecordCount=0';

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
  const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
  console.log(`Wrote ${geo.features.length} LAD boundaries to ${OUT} (${kb} KB)`);
}

main().catch((err) => {
  console.error('Build failed:', err.message);
  process.exit(1);
});