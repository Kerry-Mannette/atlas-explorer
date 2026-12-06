# Atlas Explorer — Country Information System

[Explore countries | Atlas Explorer](https://atlas-explorer-five.vercel.app/)

Atlas Explorer is a responsive Angular application for discovering countries using the [REST Countries API v5](https://restcountries.com/docs/countries). A small Node.js backend keeps the API key out of the browser and adapts v5 responses to the app's TypeScript country model. Browse the country index, search by country name, filter by region, view detailed country information, and save a personal collection in this browser.

## Features

- Country index with name search, region filter, flags, capitals, and population.
- Country detail routes with country codes (and UUID fallback for records without ISO codes), currencies, languages, time zones, borders, and map links.
- Loading, empty, retry, and network/API error states.
- Reactive favourites form with required country and nickname, whitespace/minimum/maximum length validation, optional notes, and success feedback.
- Favourites stored in browser `localStorage` only. No account, server storage, or sync.
- Angular standalone components, dependency-injected `HttpClient` service, RxJS, routing, TypeScript interfaces, and responsive CSS.
- A Node.js API proxy that authenticates with REST Countries v5 and normalizes its response format.

## Requirements

- Node.js 20.19+ (or another Angular 20 supported Node.js version)
- npm 10+

## Setup and run

Create a `.env` file from the example and add a newly generated REST Countries API key:

```powershell
npm install
Copy-Item .env.example .env
```

Set `REST_COUNTRIES_API_KEY` in `.env`, then open two terminal windows from the project directory:

```powershell
npm run start:api
```

```powershell
npm start
```

Open the local URL printed by Angular CLI (usually `http://localhost:4200`). The Angular dev server proxies `/api` requests to the local Node server. Internet access is needed to retrieve the country catalogue. Favourites remain local to the browser profile.

## Verification

```powershell
npm test -- --watch=false
npm run test:api
npm run build
```

See [TESTING.md](TESTING.md) for the automated coverage and verification record. See [docs/TECHNICAL_EXPLANATION.md](docs/TECHNICAL_EXPLANATION.md) for the technical overview and [SCRUM.md](SCRUM.md) for the project workflow.

## Project structure

```text
src/app/
  models/                 Country and favourite TypeScript interfaces
  services/               Country API client and local favourites service
  pages/
    countries-page/       Searchable, filterable country index
    country-detail-page/  Country detail route
    favourites-page/      Local collection and validated reactive form
  app.*                   Application shell, providers, and routes
server/
  index.mjs               Secure REST Countries v5 proxy
  countries.mjs           v5 response validation and model mapping
```

## Data and privacy

The Node server makes authenticated GET requests to `https://api.restcountries.com/countries/v5`. Keep `REST_COUNTRIES_API_KEY` in `.env` or your hosting provider's server-side secret settings; never put it in Angular source or a `NEXT_PUBLIC`/client-exposed variable. `.env` is ignored by Git. Revoke and replace any key that has been shared publicly. The only persisted user data is the favourites collection in `localStorage` under `atlas-explorer-favourites`. Clearing browser site data removes it.

For production deployment, deploy the Angular app and proxy together or configure the hosting platform to route `/api/*` to the Node server. Add an appropriate rate limit before exposing the proxy publicly.

## Deploy on Vercel

The `api/countries` functions serve `/api/countries` and `/api/countries/:id`; `vercel.json` also routes Angular page URLs back to the app shell. In Vercel project settings, add `REST_COUNTRIES_API_KEY` as an Environment Variable for Production and Preview, then redeploy. Do not set `PORT` or run `npm run start:api` on Vercel.

From the project directory, deploy with the Vercel CLI:

```powershell
npx vercel
npx vercel --prod
```

`npm install` and `npm run build` alone do not deploy the site. Locally, run `npm run start:api` and `npm start` in separate terminals.
