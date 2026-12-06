import { createServer } from 'node:http';
import {
  getAllCountries,
  getCountryByIdentifier,
  UpstreamError,
} from './countries-api.mjs';

const apiKey = process.env.REST_COUNTRIES_API_KEY;
const port = Number(process.env.PORT || 3001);

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url || '/', 'http://localhost');

  if (request.method !== 'GET') {
    sendJson(response, 405, { message: 'Only GET requests are supported.' });
    return;
  }

  try {
    if (requestUrl.pathname === '/api/countries') {
      sendJson(response, 200, await getAllCountries(apiKey));
      return;
    }

    const countryMatch = requestUrl.pathname.match(/^\/api\/countries\/([A-Za-z0-9-]{2,36})$/);
    if (countryMatch) {
      const identifier = countryMatch[1];
      const country = await getCountryByIdentifier(apiKey, identifier);
      if (!country) {
        sendJson(response, 404, { message: 'Country not found.' });
        return;
      }
      sendJson(response, 200, country);
      return;
    }

    sendJson(response, 404, { message: 'API route not found.' });
  } catch (error) {
    const status = Number.isInteger(error?.status) ? error.status : 502;
    if (status >= 500) {
      console.error('Country API proxy request failed:', error.message);
    }
    sendJson(response, status, { message: error.message || 'Country API request failed.' });
  }
});

server.listen(port, () => {
  console.log(`Country API proxy listening on http://127.0.0.1:${port}`);
});
