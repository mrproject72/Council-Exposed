import { describe, it, expect } from 'bun:test';
import { generateIdentity, nsecOf, npubOf, buildReportEvent, REPORT_KIND } from '../nostr';
import { signReportEvent } from '../nostr';
import { verifyEvent } from 'nostr-tools';
import { parseReportEvent } from '../nostr';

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

describe('signReportEvent', () => {
  it('produces a verified event with id, sig, and the signer pubkey', () => {
    const id = generateIdentity();
    const template = buildReportEvent(
      {
        councilLad: 'E08000025',
        category: 'corruption',
        severity: 'critical',
        title: 'T',
        description: 'D',
      },
      'r1'
    );
    const signed = signReportEvent(template, id.secretKey);
    expect(signed.pubkey).toBe(id.publicKey);
    expect(signed.id).toMatch(/^[0-9a-f]{64}$/);
    expect(signed.sig).toMatch(/^[0-9a-f]{128}$/);
    expect(verifyEvent(signed)).toBe(true);
  });
});


describe('parseReportEvent', () => {
  it('round-trips a signed report event', () => {
    const id = generateIdentity();
    const template = buildReportEvent(
      {
        councilLad: 'E08000025',
        category: 'corruption',
        severity: 'critical',
        title: 'T',
        description: 'D',
        evidence: 'https://x.test',
      },
      'r1'
    );
    const signed = signReportEvent(template, id.secretKey);
    const report = parseReportEvent(signed);
    expect(report).not.toBeNull();
    expect(report!.id).toBe('r1');
    expect(report!.councilLad).toBe('E08000025');
    expect(report!.category).toBe('corruption');
    expect(report!.severity).toBe('critical');
    expect(report!.title).toBe('T');
    expect(report!.evidence).toBe('https://x.test');
    expect(report!.pubkey).toBe(id.publicKey);
  });

  it('returns null for a non-report kind', () => {
    const fake = {
      kind: 1,
      tags: [],
      content: 'hi',
      created_at: 1,
      pubkey: 'a'.repeat(64),
      id: 'b'.repeat(64),
      sig: 'c'.repeat(128),
    };
    expect(parseReportEvent(fake)).toBeNull();
  });

  it('returns null for unparseable content', () => {
    const id = generateIdentity();
    const bad = signReportEvent(
      { kind: REPORT_KIND, tags: [['d', 'x'], ['t', 'E08000025'], ['t', 'c'], ['t', 's']], content: 'not json', created_at: 1 },
      id.secretKey
    );
    expect(parseReportEvent(bad)).toBeNull();
  });

  it('returns null when the first t tag is not a valid LAD code', () => {
    const id = generateIdentity();
    const bad = signReportEvent(
      buildReportEvent(
        {
          councilLad: 'not-a-lad',
          category: 'corruption',
          severity: 'critical',
          title: 'T',
          description: 'D',
        },
        'r1'
      ),
      id.secretKey
    );
    expect(parseReportEvent(bad)).toBeNull();
  });
});
