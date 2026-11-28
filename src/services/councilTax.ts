import { fetchJson } from './http';

export interface CouncilTaxRecord {
  bandD: number;
  previousYear: number;
  percentageChange: number;
}

export interface CouncilTaxData {
  generatedAt: string;
  year: string;
  source: { url: string; file: string; publisher: string; dateAccessed: string };
  data: Record<string, CouncilTaxRecord>;
}

export async function loadCouncilTax(): Promise<CouncilTaxData> {
  return fetchJson<CouncilTaxData>('/data/council-tax.json');
}