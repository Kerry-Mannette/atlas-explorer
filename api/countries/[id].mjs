import { getCountryByIdentifier } from '../../server/countries-api.mjs';

function jsonResponse(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return jsonResponse({ message: 'Only GET requests are supported.' }, 405);
    }

    const identifier = decodeURIComponent(new URL(request.url).pathname.split('/').pop() || '');
    if (!/^[A-Za-z0-9-]{2,36}$/.test(identifier)) {
      return jsonResponse({ message: 'API route not found.' }, 404);
    }

    try {
      const country = await getCountryByIdentifier(
        process.env.REST_COUNTRIES_API_KEY,
        identifier,
      );
      if (!country) {
        return jsonResponse({ message: 'Country not found.' }, 404);
      }
      return jsonResponse(country);
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 502;
      if (status >= 500) {
        console.error('Country API proxy request failed:', error.message);
      }
      return jsonResponse({ message: error.message || 'Country API request failed.' }, status);
    }
  },
};
