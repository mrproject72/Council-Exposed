import { resolvePostcode } from './postcode-resolver';

export interface CouncilRef {
  code: string;
  name: string;
}

let cache: Promise<CouncilRef[]> | null = null;

export function loadCouncilList(): Promise<CouncilRef[]> {
  if (!cache) {
    cache = fetch('/data/councils.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => d as CouncilRef[])
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}

function score(name: string, q: string): number {
  const n = name.toLowerCase();
  if (n === q) return 3;
  if (n.startsWith(q)) return 2;
  if (n.includes(q)) return 1;
  return 0;
}

export function searchCouncils(list: CouncilRef[], query: string, limit = 8): CouncilRef[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return list
    .map((c) => ({ c, s: score(c.name, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name))
    .slice(0, limit)
    .map((x) => x.c);
}

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

// Resolve a council from free text: a full postcode resolves to its LAD, a
// name matches the council list. Returns null when nothing matches.
export async function resolveCouncil(
  list: CouncilRef[],
  query: string,
): Promise<CouncilRef | null> {
  const q = query.trim();
  if (!q) return null;
  if (POSTCODE_RE.test(q)) {
    const r = await resolvePostcode(q);
    const code = r.ok ? r.admin?.districtCode ?? '' : '';
    if (code) return list.find((c) => c.code === code) ?? { code, name: r.admin?.district ?? code };
    return null;
  }
  return searchCouncils(list, q, 1)[0] ?? null;
}