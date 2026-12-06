import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCountry } from './countries.mjs';

const sampleCountry = {
  uuid: 'b6f7a5d6-0d2b-44ba-a018-e0c744bc1b72',
  names: { common: 'Canada', official: 'Canada' },
  codes: { alpha_2: 'CA', alpha_3: 'CAN' },
  region: 'Americas',
  subregion: 'North America',
  capitals: [{ name: 'Ottawa' }],
  population: 40000000,
  flag: {
    url_png: 'https://flags.example/ca.png',
    url_svg: 'https://flags.example/ca.svg',
    description: 'The flag of Canada.',
  },
  currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
  languages: [{ iso639_1: 'en', name: 'English' }],
  continents: ['North America'],
  timezones: ['UTC-08:00'],
  borders: ['USA'],
  maps: {
    google_maps: 'https://maps.example/google',
    open_street_maps: 'https://maps.example/osm',
  },
};

test('normalizes a v5 country record to the app country model', () => {
  assert.deepEqual(normalizeCountry(sampleCountry), {
    id: 'CAN',
    name: { common: 'Canada', official: 'Canada' },
    cca2: 'CA',
    cca3: 'CAN',
    region: 'Americas',
    subregion: 'North America',
    capital: ['Ottawa'],
    population: 40000000,
    flags: {
      png: 'https://flags.example/ca.png',
      svg: 'https://flags.example/ca.svg',
      alt: 'The flag of Canada.',
    },
    currencies: { CAD: { name: 'Canadian dollar', symbol: '$' } },
    languages: { en: 'English' },
    continents: ['North America'],
    timezones: ['UTC-08:00'],
    borders: ['USA'],
    maps: {
      googleMaps: 'https://maps.example/google',
      openStreetMaps: 'https://maps.example/osm',
    },
  });
});

test('uses the v5 UUID when a country has no ISO alpha-3 code', () => {
  const country = normalizeCountry({
    ...sampleCountry,
    names: { common: 'Abkhazia', official: 'Republic of Abkhazia' },
    codes: { alpha_2: '', alpha_3: '' },
    uuid: '0e1bae13-c4c6-40d7-955f-f2c6062381cc',
  });

  assert.equal(country.id, '0e1bae13-c4c6-40d7-955f-f2c6062381cc');
});

test('rejects records missing required country fields', () => {
  assert.throws(
    () => normalizeCountry({ names: { common: 'Unknown' } }),
    /missing required country fields/,
  );
});
