// Build public/data/council-tax.json from GOV.UK live tables (Band D, excl. parish).
// Run: node scripts/build-council-tax.mjs
//
// Source: MHCLG "Live tables on Council Tax" -> Band_D_<year>.ods (sheet exc_PP).
// No key required. Errors are thrown (no fallback values). Raw ODS is cached under .cache/.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const LIVE_TABLES = 'https://www.gov.uk/government/statistical-data-sets/live-tables-on-council-tax';
const CACHE_DIR = path.join(ROOT, '.cache');

async function getText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.text();
}

async function getBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

// Parse one ODS sheet into a grid, expanding repeated/covered cells (capped).
function parseSheet(xml, name, cap = 200) {
  const start = xml.indexOf(`table:name="${name}"`);
  if (start < 0) return null;
  const end = xml.indexOf('</table:table>', start);
  const block = xml.slice(start, end);
  const grid = [];
  for (const rb of block.split('<table:table-row').slice(1)) {
    const rep = Math.min(Number((rb.match(/table:number-rows-repeated="(\d+)"/) || [])[1] || 1), 5);
    const cells = [];
    const re = /<table:(table-cell|covered-table-cell)([^>]*?)(?:\/>|>([\s\S]*?)<\/table:table-cell>)/g;
    let m;
    while ((m = re.exec(rb))) {
      const attrs = m[2] || '';
      const inner = m[3] || '';
      const cols = Math.min(Number((attrs.match(/table:number-columns-repeated="(\d+)"/) || [])[1] || 1), cap);
      const vt = (attrs.match(/office:value-type="([^"]*)"/) || [])[1];
      let val = '';
      if (vt === 'float' || vt === 'percentage' || vt === 'currency') val = (attrs.match(/office:value="([^"]*)"/) || [])[1] || '';
      else if (vt === 'string') val = ((inner.match(/<text:p>([\s\S]*?)<\/text:p>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
      for (let c = 0; c < cols && cells.length < cap; c++) cells.push(val);
    }
    for (let r = 0; r < rep; r++) grid.push(cells.slice());
  }
  return grid;
}

const html = await getText(LIVE_TABLES);
const odsUrl = (html.match(/href="([^"]*Band_D_[^"]*\.ods)"/) || [])[1];
if (!odsUrl) throw new Error('Could not find Band D ODS link on the live tables page');

fs.mkdirSync(CACHE_DIR, { recursive: true });
const odsBuf = await getBuffer(odsUrl);
fs.writeFileSync(path.join(CACHE_DIR, 'council-tax.ods'), odsBuf);

const zip = new AdmZip(odsBuf);
const content = zip.readAsText('content.xml');
const grid = parseSheet(content, 'exc_PP');
if (!grid) throw new Error('exc_PP sheet not found in ODS');

const headerIdx = grid.findIndex((r) => r[0] === 'Code' && r[1] === 'ONS Code');
if (headerIdx < 0) throw new Error('Header row not found');
const header = grid[headerIdx];
const yearCols = [];
for (let i = 5; i < header.length; i++) {
  if (/^\d{4} to \d{4}$/.test(header[i])) yearCols.push({ i, label: header[i] });
}
if (yearCols.length < 2) throw new Error('Not enough year columns');
const latest = yearCols[yearCols.length - 1];
const prev = yearCols[yearCols.length - 2];

const data = {};
for (let r = headerIdx + 1; r < grid.length; r++) {
  const row = grid[r];
  const ons = row[1];
  if (!/^[EWSN]\d{8}$/.test(ons || '')) continue;
  if ((row[3] || '').toUpperCase() !== 'YES') continue;
  const bandD = Number.parseFloat(row[latest.i]);
  const previousYear = Number.parseFloat(row[prev.i]);
  if (!Number.isFinite(bandD) || !Number.isFinite(previousYear) || previousYear === 0) continue;
  data[ons] = {
    bandD: Math.round(bandD * 100) / 100,
    previousYear: Math.round(previousYear * 100) / 100,
    percentageChange: Math.round(((bandD - previousYear) / previousYear) * 10000) / 100,
  };
}

const out = {
  generatedAt: new Date().toISOString(),
  year: latest.label,
  source: { url: LIVE_TABLES, file: odsUrl, publisher: 'MHCLG', dateAccessed: new Date().toISOString() },
  data,
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'council-tax.json'), JSON.stringify(out));
console.log(`council-tax.json: ${Object.keys(data).length} authorities, year ${latest.label} (prev ${prev.label})`);