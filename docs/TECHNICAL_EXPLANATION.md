# Technical explanation

## 1. What does the application do?

Atlas Explorer is a Country Information System. It presents a searchable and region-filterable country catalogue, a detail page for each country, and a private collection users can save in their browser.

## 2. How is the application organized?

The Angular application is standalone. `App` provides the site header, navigation, footer, and router outlet. Feature pages live in `src/app/pages/`; API and browser-storage logic live in `src/app/services/`; `src/app/models/country.ts` defines the shared country and favourite types. `app.config.ts` registers router and HttpClient providers.

## 3. How does the app obtain country data?

`CountryApiService` injects Angular `HttpClient` and sends GET requests to the app's `/api/countries` backend. The Node.js proxy calls the authenticated REST Countries v5 API using the server-only `REST_COUNTRIES_API_KEY`, validates the v5 response, and maps its nested fields into the `Country` interface used by the UI. It uses the ISO alpha-3 code as the route ID when available and the API's UUID when an entry has no ISO code. This keeps the API key out of the browser bundle. Network and API errors reach the feature page so it can show a relevant error and retry action.

## 4. What role do TypeScript interfaces play?

`Country` describes the normalized fields used by the views, including its route ID, nested names, flags, currencies, and languages. `Favourite` describes the smaller local record. These interfaces make expected data explicit and help TypeScript catch mismatches during development; they do not validate remote JSON at runtime. The backend performs runtime checks while mapping the v5 response.

## 5. How does dependency injection work here?

Angular provides `CountryApiService` and `FavouritesService` at the root injector. Pages request them with `inject()`, while `provideHttpClient()` and `provideRouter(routes)` register framework services centrally. This keeps API/storage logic out of templates and lets tests replace dependencies with controlled providers.

## 6. How are search, filtering, and navigation implemented?

The country page uses `ngModel` to bind the search input and region selector. Its `filteredCountries` getter applies both filters to the loaded list. Angular Router maps `/` to the index, `/country/:id` to a detail page, and `/favourites` to the collection; the route ID is an ISO alpha-3 code or, for code-less records, the REST Countries UUID. A wildcard route returns to the index.

## 7. How is the favourites form validated?

The collection page uses Angular Reactive Forms. A country and a 2–32 character nickname are required; a whitespace-only nickname is invalid; the optional reason is limited to 200 characters. Submission marks controls touched and returns without saving when the form is invalid. The page also confirms that the selected country exists in the loaded country list before saving.

## 8. Where is favourite data stored?

`FavouritesService` maintains a `BehaviorSubject` and persists entries to browser `localStorage` under `atlas-explorer-favourites`. The observable updates the collection view reactively. Storage reads/writes are guarded so unavailable or malformed browser storage does not crash the app. This is local browser storage, not a server-backed account or cross-device sync.

## 9. How are loading, empty, and error states handled?

The catalogue and detail page show progress while HTTP requests are active. An empty search result has a reset action. API/network failures render an alert with a retry option. The favourites page keeps existing locally saved entries visible even if loading country choices fails.

## 10. How is the application tested?

Jasmine/Karma tests cover the application shell, requests to the local API proxy with `HttpTestingController`, the catalogue's user-visible network error state, and reactive-form validation, persistence, and success feedback. Node's built-in test runner checks the REST Countries v5-to-application model mapping and rejects malformed country records. Run `npm test -- --watch=false` and `npm run test:api`; build the production bundle with `npm run build`.
