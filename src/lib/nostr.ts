import { generateSecretKey, getPublicKey, nip19 } from 'nostr-tools';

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
