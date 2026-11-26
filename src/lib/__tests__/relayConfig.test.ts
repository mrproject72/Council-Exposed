import { describe, it, expect } from 'bun:test';
import { validateRelayConfig } from '../relayConfig';

describe('validateRelayConfig', () => {
  it('accepts a valid relay list', () => {
    const cfg = validateRelayConfig({ relays: ['wss://relay.damus.io', 'wss://nos.lol'] });
    expect(cfg.relays).toEqual(['wss://relay.damus.io', 'wss://nos.lol']);
  });
  it('rejects a non-array relays field', () => {
    expect(() => validateRelayConfig({ relays: 'nope' })).toThrow();
  });
  it('rejects an empty relay list', () => {
    expect(() => validateRelayConfig({ relays: [] })).toThrow();
  });
  it('rejects a non-wss relay url', () => {
    expect(() => validateRelayConfig({ relays: ['http://relay.example.com'] })).toThrow();
  });
});