# Scrum and project workflow

## Project goal

Deliver a small, responsive Country Information System that helps users browse country facts and keep a personal list of countries they want to remember.

## Product backlog

| Priority | User story | Acceptance criteria |
|---|---|---|
| 1 | As a visitor, I want to browse countries so that I can explore the world. | Country cards show flags and core facts; loading and API failures are clear. |
| 2 | As a visitor, I want to search and filter the country list. | Search matches country names; region selection narrows results; no matches show an empty state. |
| 3 | As a visitor, I want to open a country to learn more. | A routed detail view presents country data and handles missing/network errors. |
| 4 | As a visitor, I want to save a country with a personal nickname. | Country and nickname are required; invalid values cannot be submitted; success is confirmed. |
| 5 | As a visitor, I want my collection to persist on my device. | Entries survive reloads in localStorage and can be removed; the UI explains local-only storage. |
| 6 | As a maintainer, I want tests and setup documentation. | Service, component, form, and error behavior have automated test coverage; build succeeds. |

## Iteration plan

1. **Foundation:** scaffold Angular, define routes, models, and shared API access.
2. **Discovery:** implement country catalogue, search, region filter, and loading/error/empty states.
3. **Details and collection:** implement country details, validated reactive form, and localStorage persistence.
4. **Quality:** add unit tests, responsive/accessibility polish, and technical documentation.

## Definition of done

- Acceptance criteria are met and the code uses Angular's dependency injection, routing, TypeScript, templates, and RxJS.
- Form validation prevents invalid writes and gives users clear feedback.
- The focused automated suite passes and the production build completes.
- README, technical notes, and test evidence describe how to run and verify the project.

## Work completed

The project is implemented as one focused iteration covering all backlog items. Automated checks and their outcome are recorded in [TESTING.md](TESTING.md).
