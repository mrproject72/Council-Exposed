import { fetchJson } from './http';

export interface MpRecord {
  constituency: string;
  mp: string;
  party: string;
  memberId?: number;
  portraitUrl?: string;
  email?: string;
  phone?: string;
}

export interface MpData {
  generatedAt: string;
  source: { url: string; publisher: string; dateAccessed: string };
  data: Record<string, MpRecord>;
}

export async function loadMp(): Promise<MpData> {
  return fetchJson<MpData>('/data/mp.json');
}