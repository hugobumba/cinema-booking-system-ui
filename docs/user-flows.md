# User Flows

## Visitor flow (unauthenticated)

1. Open home page and browse featured content.
2. Go to movies catalog.
3. Open movie details and inspect upcoming sessions.
4. Attempting to reserve redirects to login.

## Customer flow

1. Register or login.
2. Open a movie and choose a session.
3. Select available seats.
4. Create `PENDING` reservation.
5. Confirm reservation before expiration timer reaches zero.
6. Review reservations in `My reservations`.

### Customer error/conflict states

- Seat conflict: API responds with conflict, UI shows recovery guidance.
- Expired reservation: confirmation is blocked and status is updated.
- Unauthorized/stale session: protected routes redirect and session is cleared safely.

## Admin flow

1. Login as admin.
2. Access dashboard and management pages.
3. Manage catalog resources and operational data.
4. Access profile page.

Stats page remains available by route but is marked as coming soon and hidden from primary nav.

## Expiration behavior in UI

- Reservation confirmation step shows countdown for pending reservations.
- Polling keeps reservation status aligned with backend.
- Session refresh keeps upcoming session filtering updated at runtime.

