export interface CountryName {
  common: string;
  official: string;
}

export interface Country {
  id: string;
  name: CountryName;
  cca2: string;
  cca3: string;
  region: string;
  subregion?: string;
  capital?: string[];
  population: number;
  flags: { png?: string; svg?: string; alt?: string };
  coatOfArms?: { png?: string; svg?: string };
  currencies?: Record<string, { name: string; symbol?: string }>;
  languages?: Record<string, string>;
  continents?: string[];
  timezones?: string[];
  borders?: string[];
  maps?: { googleMaps?: string; openStreetMaps?: string };
}

export interface Favourite {
  countryCode: string;
  countryName: string;
  nickname: string;
  reason: string;
  savedAt: string;
}
