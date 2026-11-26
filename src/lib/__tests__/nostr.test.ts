import { describe, it, expect } from 'bun:test';
import { generateIdentity, nsecOf, npubOf } from '../nostr';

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
