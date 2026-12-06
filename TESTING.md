# Testing and verification

## Automated coverage

Run the unit suite in a headless single run:

```powershell
npm test -- --watch=false
```

If Chrome is not installed on Windows, set `CHROME_BIN` to a Chromium browser executable before running the command (for example, Microsoft Edge's `msedge.exe`).

The suite covers:

- App shell and primary navigation rendering.
- Requests to the local country API proxy and HTTP error propagation using `HttpTestingController`.
- Country-list network error messaging.
- Country cards show an accessible placeholder when the API does not provide a flag image.
- Favourite form required/whitespace validation, successful save feedback, and localStorage persistence.
- REST Countries v5 response normalization and invalid-response handling using Node's built-in test runner:

```powershell
npm run test:api
```

Build the production application:

```powershell
npm run build
```

## Verification record

| Check | Result |
|---|---|
| `npm install` | Passed |
| `npm test -- --watch=false` | Passed: 9 specs in Microsoft Edge 158 headless (`CHROME_BIN` pointed to Edge) |
| `npm run test:api` | Passed: 3 Node.js tests for v5 response normalization, UUID fallback, and invalid records |
| Authenticated proxy smoke test | Passed: country list returned 254 records; CAN detail returned Canada; UUID detail returned Abkhazia |
| `npm run build` | Passed |

No screenshots are included because runtime screenshots were not part of this source-only implementation.
