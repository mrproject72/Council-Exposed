import { SimplePool } from 'nostr-tools/pool';

export interface RelayStatus {
  url: string;
  connected: boolean;
  readable: boolean;
}

// Probe each relay independently with a timeout so the UI reflects reality
// even when some relays are down or slow (the set changes over time).
export async function checkRelays(relays: string[]): Promise<RelayStatus[]> {
  return Promise.all(
    relays.map(async (url): Promise<RelayStatus> => {
      const pool = new SimplePool();
      const status: RelayStatus = { url, connected: false, readable: false };
      const timeout = <T,>(p: Promise<T>, ms: number): Promise<T> =>
        Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
      try {
        await timeout(pool.ensureRelay(url), 6000);
        status.connected = true;
        try {
          const evs = await timeout(pool.querySync([url], { kinds: [1], limit: 1 }), 6000);
          status.readable = Array.isArray(evs);
        } catch {
          status.readable = false;
        }
      } catch {
        status.connected = false;
      } finally {
        pool.close([url]);
      }
      return status;
    }),
  );
}