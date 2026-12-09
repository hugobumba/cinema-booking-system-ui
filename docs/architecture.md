# UI Architecture

## Project structure

The frontend follows a feature-oriented layout under `src/`:

- `app/`: app bootstrap, providers and routing.
- `features/`: domain features (`auth`, `movies`, `reservations`, `admin`, `customer`).
- `shared/`: shared API client, theme, layout and utilities.

This keeps business screens close to their API integration and tests.

## Routing and access control

Routing is centralized in `src/app/router/AppRouter.tsx`.

- Public routes: home, login/register, movies catalog and details.
- Protected routes: reservation flow and profile.
- Role-based routes:
  - `CUSTOMER`: customer reservations.
  - `ADMIN`: management and operations pages.

`ProtectedRoute` validates authentication state and role before rendering.

## Data layer

The app uses TanStack React Query for:

- async fetch lifecycle (`loading/error/success`)
- cache and refetch control
- mutation handling for reservation create/confirm/cancel

Runtime refresh is used on upcoming showtimes to keep UI current without full page reload.

## HTTP client

`src/shared/api/httpClient.ts` uses Axios with interceptors:

- injects `Authorization` bearer token for protected calls
- keeps token metadata in request config for safe `401` handling
- avoids session cleanup for stale/no-token unauthorized responses

## API contract typing

Types are generated from OpenAPI into `src/shared/api/generated/openapi.d.ts`.

Generation command:

```bash
npm run generate:types
```

This improves safety for DTO usage across features.


