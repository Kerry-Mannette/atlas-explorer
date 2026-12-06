import test from 'node:test';
import assert from 'node:assert/strict';
import countriesHandler from '../api/countries/index.mjs';
import countryHandler from '../api/countries/[id].mjs';

const sampleCountry = {
  names: { common: 'Canada', official: 'Canada' },
  codes: { alpha_2: 'CA', alpha_3: 'CAN' },
  region: 'Americas',
  population: 40000000,
};

test('Vercel country endpoints return normalized country records', async () => {
  const previousApiKey = process.env.REST_COUNTRIES_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.REST_COUNTRIES_API_KEY = 'test-api-key';
  globalThis.fetch = async () => new Response(JSON.stringify({
    data: {
      objects: [sampleCountry],
      meta: { more: false, total: 1 },
    },
  }));

  try {
    const countriesResponse = await countriesHandler.fetch(
      new Request('https://example.test/api/countries'),
    );
    assert.equal(countriesResponse.status, 200);
    assert.equal((await countriesResponse.json())[0].id, 'CAN');

    const countryResponse = await countryHandler.fetch(
      new Request('https://example.test/api/countries/CAN'),
    );
    assert.equal(countryResponse.status, 200);
    assert.equal((await countryResponse.json()).name.common, 'Canada');
  } finally {
    globalThis.fetch = originalFetch;
    if (previousApiKey === undefined) {
      delete process.env.REST_COUNTRIES_API_KEY;
    } else {
      process.env.REST_COUNTRIES_API_KEY = previousApiKey;
    }
  }
});

test('Vercel country endpoint reports missing API configuration', async () => {
  const previousApiKey = process.env.REST_COUNTRIES_API_KEY;
  delete process.env.REST_COUNTRIES_API_KEY;

  try {
    const response = await countriesHandler.fetch(
      new Request('https://example.test/api/countries'),
    );
    assert.equal(response.status, 503);
    assert.match((await response.json()).message, /REST_COUNTRIES_API_KEY/);
  } finally {
    if (previousApiKey !== undefined) {
      process.env.REST_COUNTRIES_API_KEY = previousApiKey;
    }
  }
});
