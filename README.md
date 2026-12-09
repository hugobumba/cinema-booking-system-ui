# Cinema Booking System UI

React + TypeScript frontend for catalog browsing, showtime selection, and seat reservation.

## Objective

Demonstrate a complete cinema booking flow integrated with the API:

- visitor: browse catalog and showtimes
- customer: reserve and confirm seats
- administrator: manage catalog and operations

## Main features

- Movies catalog and movie details
- Upcoming showtimes with runtime refresh
- Step-by-step reservation flow (selection, summary, confirmation)
- Customer area (`My reservations`, `Profile`)
- Admin area (management and operations)
- Role-based route protection with `401` handling

## Technology stack

- React 19 + TypeScript
- Vite
- React Router
- TanStack React Query
- Axios
- Material UI
- Vitest + Testing Library

## Requirements

- Node.js 20+
- npm

## Configuration

Copy the environment template:

```bash
cd /Users/ctw04252/Desktop/github/cbs/cinema-booking-system-ui
cp .env.example .env
```

Main variables:

- `VITE_API_URL` (for example: `http://localhost:8090`)
- `VITE_RESERVATION_EXPIRATION_MINUTES` (functional default: `10`)

## Run locally

```bash
cd /Users/ctw04252/Desktop/github/cbs/cinema-booking-system-ui
npm install
npm run dev
```

## Tests and build

```bash
cd /Users/ctw04252/Desktop/github/cbs/cinema-booking-system-ui
npm run test
npm run build
```

Useful scripts:

- `npm run lint`
- `npm run format:check`
- `npm run generate:types`

## API integration

- Expected local API: `http://localhost:8090`
- OpenAPI is consumed to generate TypeScript types in the frontend

## Hosting configuration (demo-ready)

- Set `VITE_API_URL` at build time to the public API URL.
- Keep `VITE_RESERVATION_EXPIRATION_MINUTES` aligned with backend expiration settings.
- Configure SPA route fallback to `index.html` for direct access/refresh on nested routes.
  - This repo includes `public/_redirects` with `/* /index.html 200` for hosts that support this format.

## Additional documentation

- Architecture: `docs/architecture.md`
- User flows: `docs/user-flows.md`
- Supporting images:
  - `docs/images/catalog.png`
  - `docs/images/reservation.png`

## Known limitations

- JWT is stored in `localStorage` for UX simplicity.
- Client-side logout does not revoke tokens server-side.
- Showtime dates are rendered in the browser local timezone.
- The admin statistics page is marked as "coming soon".

