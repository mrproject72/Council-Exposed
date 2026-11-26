#!/usr/bin/env node
// Verifies which CouncilWatch UK data sources are reachable without an API key.
// Run: node scripts/verify-sources.mjs
// Exit code 1 only if a source marked reliable is unreachable.

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const sources = [
  {
    name: 'data.gov.uk (CKAN)',
    reliable: true,
    url: 'https://ckan.publishing.service.gov.uk/api/3/action/package_search?q=council%20spending&rows=1',
    expect: (json) => typeof json?.result?.count === 'number',
  },
  {
    name: 'ONS Open Geography (LAD boundaries)',
    reliable: true,
    url: 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Local_Authority_Districts_December_2023_Boundaries_UK_BUC/FeatureServer/0/query?where=1%3D1&outFields=LAD23CD%2CLAD23NM&outSR=4326&f=geojson&returnGeometry=false&resultRecordCount=1',
    expect: (json) => json?.type === 'FeatureCollection' && Array.isArray(json?.features),
  },
  {
    name: 'GOV.UK council tax live tables',
    reliable: true,
    url: 'https://www.gov.uk/government/statistical-data-sets/live-tables-on-local-government-finance',
    expect: null,
  },
  {
    name: 'CivAccount',
    reliable: true,
    url: 'https://www.civaccount.co.uk/',
    expect: null,
  },
  {
    name: 'WhatDoTheyKnow (FOI)',
    reliable: false,
    reason: 'WAF blocks automated requests; API v2 needs a key',
    url: 'https://www.whatdotheyknow.com/api/v2/body.json',
    expect: null,
  },
  {
    name: 'TheyWorkForYou (MP data)',
    reliable: false,
    reason: 'API key required; v1 endpoint returns 503 without a key',
    url: 'https://www.theyworkforyou.com/api/v1/getMP.json?constituency=Birmingham%20Edgbaston',
    expect: null,
  },
  {
    name: 'mySociety MapIt (postcode lookup)',
    reliable: false,
    reason: 'API key required for production; unauthenticated calls are rate-limited (503)',
    url: 'https://mapit.mysociety.org/postcode/B1%201AA',
    expect: null,
  },
];

let failed = 0;

for (const s of sources) {
  try {
    const res = await fetch(s.url, { headers: { 'User-Agent': UA, Accept: '*/*' } });
    let ok = res.ok;
    let detail = `HTTP ${res.status}`;
    if (ok && s.expect && res.headers.get('content-type')?.includes('json')) {
      const json = await res.json();
      ok = s.expect(json);
      detail += ok ? ' (payload ok)' : ' (unexpected payload)';
    }
    if (s.reliable) {
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${s.name}: ${detail}`);
      if (!ok) failed++;
    } else {
      console.log(`KEY   ${s.name}: ${detail} - ${s.reason}`);
    }
  } catch (err) {
    if (s.reliable) {
      console.log(`FAIL  ${s.name}: ${err.message}`);
      failed++;
    } else {
      console.log(`KEY   ${s.name}: ${err.message} - ${s.reason}`);
    }
  }
}

if (failed > 0) {
  console.error(`\n${failed} reliable source(s) unreachable.`);
  process.exit(1);
}
console.log('\nAll reliable sources reachable.');