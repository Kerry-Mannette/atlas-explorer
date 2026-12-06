import { normalizeCountry } from './countries.mjs';

const API_BASE = 'https://api.restcountries.com/countries/v5';
const COUNTRY_FIELDS = [
  'names.common',
  'names.official',
  'uuid',
  'codes.alpha_2',
  'codes.alpha_3',
  'region',
  'subregion',
  'capitals',
  'population',
  'flag.url_png',
  'flag.url_svg',
  'flag.description',
  'currencies',
  'languages',
  'continents',
  'timezones',
  'borders',
  'maps',
].join(',');
const PAGE_SIZE = 100;

export class UpstreamError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export async function fetchCountries(apiKey, path, params = {}) {
  if (!apiKey) {
    throw new UpstreamError('REST_COUNTRIES_API_KEY is not configured on the server.', 503);
  }

  const url = new URL(path ? `${API_BASE}/${path}` : API_BASE);
  url.searchParams.set('response_fields', COUNTRY_FIELDS);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new UpstreamError('Could not connect to the REST Countries API.', 502);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new UpstreamError('REST Countries API returned invalid JSON.', 502);
  }

  if (!response.ok || (Array.isArray(payload?.errors) && payload.errors.length > 0)) {
    const message = payload?.errors?.map((error) => error?.message).filter(Boolean).join('; ')
      || 'REST Countries API request failed.';
    throw new UpstreamError(message, response.ok ? 502 : response.status);
  }

  const data = payload?.data;
  if (!data || !Array.isArray(data.objects)) {
    throw new UpstreamError('REST Countries API returned an unexpected response shape.', 502);
  }

  return data;
}

export async function getAllCountries(apiKey) {
  const countries = [];
  let offset = 0;

  while (true) {
    const data = await fetchCountries(apiKey, '', { limit: String(PAGE_SIZE), offset: String(offset) });
    countries.push(...data.objects);

    let hasMore;
    if (typeof data.meta?.more === 'boolean') {
      hasMore = data.meta.more;
    } else if (Number.isFinite(data.meta?.total)) {
      hasMore = offset + data.objects.length < data.meta.total;
    } else if (data.objects.length < PAGE_SIZE) {
      hasMore = false;
    } else {
      throw new UpstreamError('REST Countries API response is missing pagination metadata.', 502);
    }

    if (!hasMore) {
      return countries.map(normalizeCountry);
    }
    if (data.objects.length === 0) {
      throw new UpstreamError('REST Countries API returned an empty page before the end of the list.', 502);
    }

    offset += data.objects.length;
  }
}

export async function getCountryByIdentifier(apiKey, identifier) {
  const isUuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(identifier);
  const property = isUuid ? 'uuid' : 'codes.alpha_3';
  const data = await fetchCountries(apiKey, `${property}/${encodeURIComponent(identifier)}`);

  return data.objects.length ? normalizeCountry(data.objects[0]) : undefined;
}
