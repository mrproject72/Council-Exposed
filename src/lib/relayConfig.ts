export interface RelayConfig {
  relays: string[];
}

export function validateRelayConfig(raw: unknown): RelayConfig {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !Array.isArray((raw as { relays?: unknown }).relays)
  ) {
    throw new Error('relay config: "relays" must be an array');
  }
  const relays = (raw as { relays: unknown[] }).relays;
  if (relays.length === 0) {
    throw new Error('relay config: at least one relay is required');
  }
  for (const r of relays) {
    if (typeof r !== 'string' || !r.startsWith('wss://')) {
      throw new Error(`relay config: relay must be a wss:// url, got ${String(r)}`);
    }
  }
  return { relays: relays as string[] };
}

export async function loadRelayConfig(): Promise<RelayConfig> {
  const res = await fetch('/data/council-relay-config.json');
  if (!res.ok) {
    throw new Error(`relay config: failed to load (${res.status})`);
  }
  return validateRelayConfig(await res.json());
}