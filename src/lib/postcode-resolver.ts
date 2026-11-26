// UK postcode resolver, ported from maptools.uk's shared
// /js/postcode-resolver.js (window.MapToolsPostcode) and the admin-field
// lookup in /tools/uk-boundaries-lookup.js (lookupPostcodeString).
//
// One adaptation: maptools ships local postcode shards and a local
// postcode -> admin-code dataset. We ship neither, so the local tier is a
// no-op and the admin fields (council / county / ward / constituency) come
// from the same postcodes.io response the resolver already fetches. The
// parsing, terminated handling and ruled refusals are copied verbatim so the
// behaviour and wording match maptools exactly.

export const UNSUPPORTED_REGION_MESSAGE =
  'Northern Ireland is not supported. Postcode location data for Northern Ireland is licensed separately from the rest of the UK and is not available under an open licence, so BT postcodes are not included. We would like to support them and will revisit if the licensing changes.';

export const CHANNEL_ISLANDS_IOM_MESSAGE =
  'The Channel Islands and Isle of Man are not supported. Open UK postcode data does not include coordinates for JE, GY and IM postcodes, so they cannot be placed on a map. We would like to support them and will revisit if suitable data becomes available.';

export type Tier =
  | 'io'
  | 'io_terminated'
  | 'malformed'
  | 'both_miss'
  | 'no_position'
  | 'io_error'
  | 'unsupported_region';

export interface PostcodeAdmin {
  district: string | null;
  districtCode: string | null;
  county: string | null;
  ward: string | null;
  constituency: string | null;
}

export interface PostcodeResolution {
  ok: boolean;
  lat: number | null;
  lon: number | null;
  postcode: string | null;
  terminated?: { year: number | null; month: number | null };
  admin?: PostcodeAdmin;
  tier: Tier;
  message?: string;
}

interface Parsed {
  outward: string;
  inward: string;
  formatted: string;
}

export function normalizePostcode(str: string): string | null {
  const cleaned = String(str || '').trim().toUpperCase().replace(/\s+/g, '');
  if (cleaned.length < 5 || cleaned.length > 7) return null;
  return cleaned.slice(0, -3) + ' ' + cleaned.slice(-3);
}

export function parseUKPostcode(str: string): Parsed | null {
  const normalized = normalizePostcode(str);
  if (!normalized) return null;
  const outward = normalized.slice(0, -4);
  const inward = normalized.slice(-3);
  if (!/^[A-Z]{1,2}[0-9][0-9A-Z]?$/.test(outward)) return null;
  if (!/^[0-9][A-Z]{2}$/.test(inward)) return null;
  return { outward, inward, formatted: normalized };
}

function coordsLookSane(lat: unknown, lon: unknown): boolean {
  if (typeof lat !== 'number' || typeof lon !== 'number') return false;
  if (!isFinite(lat) || !isFinite(lon)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;
  if (Math.abs(lat) < 0.001 && Math.abs(lon) < 0.001) return false;
  return true;
}

interface IoResult {
  status: 'ok' | 'not_found' | 'no_position' | 'error';
  lat?: number;
  lon?: number;
  postcode?: string;
  terminated?: { year: number | null; month: number | null };
  admin?: PostcodeAdmin;
}

async function lookupPostcodesIo(parsed: Parsed): Promise<IoResult> {
  const url = 'https://api.postcodes.io/postcodes/' + parsed.formatted.replace(/\s+/g, '');
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    return { status: 'error' };
  }
  if (res.ok) {
    let body: any;
    try {
      body = await res.json();
    } catch {
      return { status: 'error' };
    }
    const r = body && body.result;
    if (r && r.latitude != null && r.longitude != null && coordsLookSane(r.latitude, r.longitude)) {
      const codes = r.codes || {};
      return {
        status: 'ok',
        lat: r.latitude,
        lon: r.longitude,
        postcode: r.postcode || parsed.formatted,
        admin: {
          district: r.admin_district ?? null,
          districtCode: codes.admin_district ?? codes.lau2 ?? null,
          county: r.admin_county ?? null,
          ward: r.admin_ward ?? null,
          constituency: r.parliamentary_constituency ?? null,
        },
      };
    }
    if (r) return { status: 'no_position' };
    return { status: 'error' };
  }
  if (res.status === 404) {
    let body: any;
    try {
      body = await res.json();
    } catch {
      return { status: 'not_found' };
    }
    const t = body && body.terminated;
    if (t && t.latitude != null && t.longitude != null && coordsLookSane(t.latitude, t.longitude)) {
      return {
        status: 'ok',
        lat: t.latitude,
        lon: t.longitude,
        postcode: parsed.formatted,
        terminated: { year: t.year_terminated ?? null, month: t.month_terminated ?? null },
      };
    }
    return { status: 'not_found' };
  }
  return { status: 'error' };
}

export async function resolvePostcode(query: string): Promise<PostcodeResolution> {
  const parsed = parseUKPostcode(query);
  if (!parsed) {
    return { ok: false, lat: null, lon: null, postcode: null, tier: 'malformed', message: 'Not recognised as a UK postcode.' };
  }
  if (/^BT/.test(parsed.outward)) {
    return { ok: false, lat: null, lon: null, postcode: null, tier: 'unsupported_region', message: UNSUPPORTED_REGION_MESSAGE };
  }
  if (/^(JE|GY|IM)/.test(parsed.outward)) {
    return { ok: false, lat: null, lon: null, postcode: null, tier: 'no_position', message: CHANNEL_ISLANDS_IOM_MESSAGE };
  }
  const io = await lookupPostcodesIo(parsed);
  if (io.status === 'ok') {
    return {
      ok: true,
      lat: io.lat!,
      lon: io.lon!,
      postcode: io.postcode!,
      terminated: io.terminated,
      admin: io.admin,
      tier: io.terminated ? 'io_terminated' : 'io',
    };
  }
  if (io.status === 'not_found') {
    return { ok: false, lat: null, lon: null, postcode: null, tier: 'both_miss', message: `${parsed.formatted} is not a postcode we can find.` };
  }
  if (io.status === 'no_position') {
    return { ok: false, lat: null, lon: null, postcode: null, tier: 'no_position', message: `${parsed.formatted} is real but has no map location.` };
  }
  return { ok: false, lat: null, lon: null, postcode: null, tier: 'io_error', message: 'Postcode lookup is unavailable right now. Please try again.' };
}

export function terminatedToastMessage(r: PostcodeResolution): string {
  if (!r.terminated) return '';
  const yyyy = r.terminated.year != null ? r.terminated.year : '?';
  const mm = r.terminated.month != null ? String(r.terminated.month).padStart(2, '0') : '??';
  return `${r.postcode} is a terminated postcode (withdrawn ${mm}/${yyyy}). Using historical coordinates.`;
}