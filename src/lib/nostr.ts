import { generateSecretKey, getPublicKey, nip19, finalizeEvent, SimplePool } from 'nostr-tools';
import type { EventTemplate, VerifiedEvent } from 'nostr-tools';
import type { Event } from 'nostr-tools';

export const REPORT_KIND = 30000;

export interface Identity {
  publicKey: string;
  secretKey: Uint8Array;
}

export function generateIdentity(): Identity {
  const secretKey = generateSecretKey();
  return { publicKey: getPublicKey(secretKey), secretKey };
}

export function nsecOf(identity: Identity): string {
  return nip19.nsecEncode(identity.secretKey);
}

export function npubOf(identity: Identity): string {
  return nip19.npubEncode(identity.publicKey);
}

export interface ReportInput {
  councilLad: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  evidence?: string;
}

export function buildReportEvent(input: ReportInput, reportId: string): EventTemplate {
    const content: { title: string; description: string; evidence?: string } = {
      title: input.title,
      description: input.description,
    };
    if (input.evidence) content.evidence = input.evidence;
    return {
      kind: REPORT_KIND,
      tags: [
        ['d', reportId],
        ['t', input.councilLad],
        ['t', input.category],
        ['t', input.severity],
      ],
      content: JSON.stringify(content),
      created_at: Math.floor(Date.now() / 1000),
    };
}

export function signReportEvent(template: EventTemplate, secretKey: Uint8Array): VerifiedEvent {
  return finalizeEvent(template, secretKey);
}

export async function publishToRelays(
  event: VerifiedEvent,
  relays: string[]
): Promise<{ published: string[]; failed: string[] }> {
  const pool = new SimplePool();
  const published: string[] = [];
  const failed: string[] = [];
  await Promise.all(
    relays.map(async (url) => {
      try {
        await pool.publish([url], event);
        published.push(url);
      } catch {
        failed.push(url);
      }
    })
  );
  pool.close(relays);
  if (published.length === 0) {
    throw new Error('Failed to publish to any relay');
  }
  return { published, failed };
}


export interface Report {
  id: string;
  eventId: string;
  pubkey: string;
  councilLad: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  evidence?: string;
  createdAt: number;
}

export function parseReportEvent(event: Event): Report | null {
  if (event.kind !== REPORT_KIND) return null;
  const dTag = event.tags.find((t) => t[0] === 'd');
  const tTags = event.tags.filter((t) => t[0] === 't').map((t) => t[1]);
  if (!dTag || tTags.length < 3) return null;
  const lad = tTags[0];
  if (!/^[EWSN]\d{8}$/.test(lad)) return null;
  let parsed: { title?: string; description?: string; evidence?: string };
  try {
    parsed = JSON.parse(event.content);
  } catch {
    return null;
  }
  return {
    id: dTag[1],
    eventId: event.id,
    pubkey: event.pubkey,
    councilLad: lad,
    category: tTags[1],
    severity: tTags[2],
    title: parsed.title ?? '',
    description: parsed.description ?? '',
    evidence: parsed.evidence || undefined,
    createdAt: event.created_at,
  };
}

export async function fetchCouncilReports(councilLad: string, relays: string[]): Promise<Report[]> {
  const filter = { kinds: [REPORT_KIND], '#t': [councilLad], limit: 200 };
  // Query each relay independently with a timeout so one slow/dead relay
  // cannot block the whole feed (querySync waits on every relay it is given).
  const settled = await Promise.allSettled(
    relays.map(async (url) => {
      const pool = new SimplePool();
      try {
        await pool.ensureRelay(url);
        const events = await Promise.race([
          pool.querySync([url], filter),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`timeout: ${url}`)), 8000),
          ),
        ]);
        return events;
      } finally {
        pool.close([url]);
      }
    }),
  );
  const reachable = settled.filter((s): s is PromiseFulfilledResult<Event[]> => s.status === 'fulfilled');
  if (reachable.length === 0) {
    throw new Error('No relay reachable for council feed');
  }
  const events = reachable.flatMap((s) => s.value);
  const reports = events
    .map(parseReportEvent)
    .filter((r): r is Report => r !== null);
  const byId = new Map<string, Report>();
  for (const r of reports) {
    const existing = byId.get(r.id);
    if (!existing || r.createdAt > existing.createdAt) byId.set(r.id, r);
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
}
