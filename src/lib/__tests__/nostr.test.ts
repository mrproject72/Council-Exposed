import { describe, it, expect } from 'bun:test';
import { generateIdentity, nsecOf, npubOf, buildReportEvent, REPORT_KIND } from '../nostr';

describe('generateIdentity', () => {
  it('returns a 64-char hex public key and a 32-byte secret key', () => {
    const id = generateIdentity();
    expect(id.publicKey).toMatch(/^[0-9a-f]{64}$/);
    expect(id.secretKey).toBeInstanceOf(Uint8Array);
    expect(id.secretKey.length).toBe(32);
  });
  it('produces distinct identities on each call', () => {
    const a = generateIdentity();
    const b = generateIdentity();
    expect(a.publicKey).not.toBe(b.publicKey);
  });
  it('encodes nsec and npub', () => {
    const id = generateIdentity();
    expect(nsecOf(id)).toMatch(/^nsec1/);
    expect(npubOf(id)).toMatch(/^npub1/);
  });
});

describe('buildReportEvent', () => {
  const input = {
    councilLad: 'E08000025',
    category: 'corruption',
    severity: 'critical',
    title: 'Test report',
    description: 'Body text',
    evidence: 'https://example.com/source',
  };
  it('builds a kind 30000 event with d and t tags', () => {
    const ev = buildReportEvent(input, 'abc123');
    expect(ev.kind).toBe(REPORT_KIND);
    expect(ev.tags).toContainEqual(['d', 'abc123']);
    expect(ev.tags).toContainEqual(['t', 'E08000025']);
    expect(ev.tags).toContainEqual(['t', 'corruption']);
    expect(ev.tags).toContainEqual(['t', 'critical']);
  });
  it('serialises title, description, evidence into content', () => {
    const ev = buildReportEvent(input, 'abc123');
    const content = JSON.parse(ev.content);
    expect(content.title).toBe('Test report');
    expect(content.description).toBe('Body text');
    expect(content.evidence).toBe('https://example.com/source');
  });
  it('sets created_at to a recent unix timestamp', () => {
    const ev = buildReportEvent(input, 'abc123');
    const now = Math.floor(Date.now() / 1000);
    expect(Math.abs(now - ev.created_at)).toBeLessThan(5);
  });
});
