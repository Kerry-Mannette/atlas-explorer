import { getAllCountries } from '../../server/countries-api.mjs';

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

    try {
      const countries = await getAllCountries(process.env.REST_COUNTRIES_API_KEY);
      return jsonResponse(countries);
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 502;
      if (status >= 500) {
        console.error('Country API proxy request failed:', error.message);
      }
      return jsonResponse({ message: error.message || 'Country API request failed.' }, status);
    }
  },
};
