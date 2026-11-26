import { fetchJson } from './http';

const ONS_LAD_SERVICE =
  'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Local_Authority_Districts_December_2023_Boundaries_UK_BUC/FeatureServer/0/query';

export interface CouncilBoundary {
  code: string;
  name: string;
  welshName: string;
  longitude: number;
  latitude: number;
}

interface OnsFeature {
  properties: {
    LAD23CD: string;
    LAD23NM: string;
    LAD23NMW: string;
    LONG: number;
    LAT: number;
  };
}

interface OnsFeatureCollection {
  type: 'FeatureCollection';
  features: OnsFeature[];
}

export async function getCouncilBoundaries(): Promise<CouncilBoundary[]> {
  const params = new URLSearchParams({
    where: '1=1',
    outFields: 'LAD23CD,LAD23NM,LAD23NMW,LONG,LAT',
    outSR: '4326',
    f: 'geojson',
    returnGeometry: 'false',
  });

  const data = await fetchJson<OnsFeatureCollection>(`${ONS_LAD_SERVICE}?${params.toString()}`);

  return data.features.map((f) => ({
    code: f.properties.LAD23CD,
    name: f.properties.LAD23NM,
    welshName: f.properties.LAD23NMW?.trim() ?? '',
    longitude: f.properties.LONG,
    latitude: f.properties.LAT,
  }));
}