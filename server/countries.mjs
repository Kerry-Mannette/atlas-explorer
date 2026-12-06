export function normalizeCountry(country) {
  if (!country || typeof country !== 'object') {
    throw new Error('Country API returned an invalid country record.');
  }

  const commonName = country.names?.common;
  const alpha2 = country.codes?.alpha_2;
  const alpha3 = country.codes?.alpha_3;
  const uuid = country.uuid;

  if (
    typeof commonName !== 'string'
    || typeof alpha2 !== 'string'
    || typeof alpha3 !== 'string'
    || typeof country.region !== 'string'
    || typeof country.population !== 'number'
  ) {
    throw new Error('Country API response is missing required country fields.');
  }
  if (!alpha3.trim() && (typeof uuid !== 'string' || !uuid.trim())) {
    throw new Error('Country API response has no usable country identifier.');
  }

  const capitals = requireArray(country.capitals, 'capitals')
    .map((capital) => capital?.name)
    .filter((name) => typeof name === 'string');
  const currencies = Object.fromEntries(
    requireArray(country.currencies, 'currencies')
      .filter((currency) => typeof currency?.code === 'string' && typeof currency?.name === 'string')
      .map((currency) => [currency.code, { name: currency.name, symbol: currency.symbol }]),
  );
  const languages = Object.fromEntries(
    requireArray(country.languages, 'languages')
      .filter((language) => typeof language?.name === 'string')
      .map((language, index) => [
        language.iso639_1 || language.bcp47 || String(index),
        language.name,
      ]),
  );
  const flag = country.flag && typeof country.flag === 'object' ? country.flag : {};
  const maps = country.maps && typeof country.maps === 'object' ? country.maps : undefined;

  return {
    id: alpha3.trim() ? alpha3 : uuid,
    name: {
      common: commonName,
      official: typeof country.names.official === 'string' ? country.names.official : commonName,
    },
    cca2: alpha2,
    cca3: alpha3,
    region: country.region,
    subregion: typeof country.subregion === 'string' ? country.subregion : undefined,
    capital: capitals,
    population: country.population,
    flags: {
      png: typeof flag.url_png === 'string' ? flag.url_png : undefined,
      svg: typeof flag.url_svg === 'string' ? flag.url_svg : undefined,
      alt: typeof flag.description === 'string' ? flag.description : undefined,
    },
    currencies,
    languages,
    continents: stringArray(country.continents, 'continents'),
    timezones: stringArray(country.timezones, 'timezones'),
    borders: stringArray(country.borders, 'borders'),
    maps: maps
      ? {
          googleMaps: typeof maps.google_maps === 'string' ? maps.google_maps : undefined,
          openStreetMaps: typeof maps.open_street_maps === 'string' ? maps.open_street_maps : undefined,
        }
      : undefined,
  };
}

function requireArray(value, field) {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    throw new Error(`Country API response field "${field}" must be an array.`);
  }
  return value;
}

function stringArray(value, field) {
  return requireArray(value, field).filter((entry) => typeof entry === 'string');
}
