import { generateSecretKey, getPublicKey, nip19, finalizeEvent } from 'nostr-tools';
import type { EventTemplate, VerifiedEvent } from 'nostr-tools';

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
  return {
    kind: REPORT_KIND,
    tags: [
      ['d', reportId],
      ['t', input.councilLad],
      ['t', input.category],
      ['t', input.severity],
    ],
    content: JSON.stringify({
      title: input.title,
      description: input.description,
      evidence: input.evidence ?? '',
    }),
    created_at: Math.floor(Date.now() / 1000),
  };
}

export function signReportEvent(template: EventTemplate, secretKey: Uint8Array): VerifiedEvent {
  return finalizeEvent(template, secretKey);
}
