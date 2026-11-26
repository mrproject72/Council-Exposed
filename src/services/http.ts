export class DataSourceError extends Error {
  readonly url: string;
  readonly status?: number;

  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = 'DataSourceError';
    this.url = url;
    this.status = status;
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
    });
  } catch (err) {
    throw new DataSourceError(`Network request failed: ${(err as Error).message}`, url);
  }

  if (!res.ok) {
    throw new DataSourceError(`Request failed with status ${res.status}`, url, res.status);
  }

  try {
    return (await res.json()) as T;
  } catch (err) {
    throw new DataSourceError(`Invalid JSON response: ${(err as Error).message}`, url, res.status);
  }
}