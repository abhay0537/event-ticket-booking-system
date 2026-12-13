# Event Ticket Booking System

REST API for browsing events and booking tickets. Node.js, Express, SQLite, JWT. React and Tailwind frontend.

## Run the backend

Requires Node.js 20 or newer.

```bash
cd backend
npm install
cp .env.example .env        # then set JWT_SECRET
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=change-me-123 npm run create-admin
npm start                   # http://localhost:3000
npm run test:coverage
```

(On Windows PowerShell, set `$env:ADMIN_EMAIL` and `$env:ADMIN_PASSWORD` before `npm run create-admin`.)

## Run the frontend

With the backend running, in a second terminal:

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
npm test
```

## API

Every route except `/api/auth/*` needs `Authorization: Bearer <token>`.

| Method | Route | Access | Body / query |
|---|---|---|---|
| POST | /api/auth/register | public | name, email, password |
| POST | /api/auth/login | public | email, password |
| GET | /api/events | user | |
| GET | /api/events/search | user | name, venue, category, from, to, minPrice, maxPrice |
| POST | /api/events | admin | code, name, venue, category, startsAt, price, seatsAvailable |
| PUT | /api/events/:id | admin | as above; seatsAvailable optional |
| DELETE | /api/events/:id | admin | |
| POST | /api/events/:id/book | user | tickets |
| POST | /api/events/:id/add-seats | admin | seats |
| GET | /api/bookings/me | user | |
| POST | /api/bookings/:id/cancel | owner | |

## Design decisions

- Event codes are unique regardless of letter case.
- Money is stored in paise (integers) to avoid rounding errors.
- Dates need a timezone and are stored in UTC. `from` and `to` are whole UTC days.
- An event with booking records cannot be deleted, so history is preserved.
- Search returns upcoming events only.
- Layers: routes (HTTP), services (business rules), SQLite (constraints). The database and clock are injected for testing.

## My AI Usage

- **Tool:** Claude (claude.ai).
- **How:** Claude generated the initial backend and frontend: tests, implementation, commit history and this README, working test-first from the assessment PDF.
- **Reflection:** _Write this yourself after reviewing and changing the code._
