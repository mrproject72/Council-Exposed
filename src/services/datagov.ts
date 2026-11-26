import { fetchJson } from './http';

const CKAN_BASE = 'https://ckan.publishing.service.gov.uk/api/3/action/package_search';

export interface CkanDataset {
  title: string;
  name: string;
  url: string;
  notes: string;
}

interface CkanResponse {
  result: {
    count: number;
    results: CkanDataset[];
  };
}

export async function searchDatasets(query: string, rows = 5): Promise<CkanResponse['result']> {
  const params = new URLSearchParams({ q: query, rows: String(rows) });
  const data = await fetchJson<CkanResponse>(`${CKAN_BASE}?${params.toString()}`);
  return data.result;
}