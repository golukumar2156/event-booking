# Event Ticket Booking System

A full-stack app for browsing upcoming events and booking tickets. Users register, search and filter events, book tickets and cancel their bookings. Admins create, edit and delete events and add seats.

Built as a TDD kata: the backend was developed test-first, and the git history shows the red → green → refactor steps (`test:` commits followed by `feat:` and `refactor:` commits).

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js 22, TypeScript, Express 4, Prisma 6, zod |
| Database | MongoDB (Atlas in development, in-memory replica set in tests) |
| Auth | JWT (bearer tokens), bcrypt password hashing, role-based access (USER / ADMIN) |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Testing | Jest + Supertest + mongodb-memory-server (backend); Vitest + Testing Library (frontend) |
| Quality | ESLint, Prettier, strict TypeScript |

## Project structure

```
event-booking/
├── backend/
│   ├── prisma/            # schema.prisma, seed.ts
│   ├── src/
│   │   ├── config/        # validated environment variables
│   │   ├── errors/        # AppError and error codes
│   │   ├── lib/           # prisma client, JWT helpers, transaction retry, utilities
│   │   ├── middleware/    # authenticate, requireRole, validate, errorHandler, notFound
│   │   ├── modules/       # auth, events, bookings (routes → controller → service → schemas)
│   │   ├── app.ts         # Express app factory (used by tests)
│   │   └── server.ts      # starts the HTTP server
│   ├── tests/             # integration + unit tests, helpers, global setup
│   └── test-report.txt
├── frontend/
│   ├── src/
│   │   ├── api/           # typed fetch client and endpoint helpers
│   │   ├── components/    # ui/, layout/, events/, bookings/, route guards
│   │   ├── context/       # auth and toast providers
│   │   ├── hooks/         # useEvents, useBookings, useDebounce, ...
│   │   ├── pages/         # Login, Register, Events, My Bookings, Admin
│   │   ├── types/ utils/  # shared types, formatting and validation helpers
│   │   └── test/          # test setup and fixtures
│   └── test-report.txt
├── docs/API.md            # API contract
└── prompts/               # AI chat history
```

## Running locally

### Prerequisites

- Node.js 20 or newer, npm 10+
- A MongoDB database that supports transactions, such as a free MongoDB Atlas cluster. A standalone local `mongod` won't work, because Prisma needs a replica set for transactions.

### Backend

```bash
cd backend
npm install
cp .env.example .env          # Windows: copy .env.example .env
# edit .env and set MONGO_URI and JWT_SECRET
npx prisma db push            # creates collections and indexes
npm run seed                  # admin account + sample events
npm run dev                   # http://localhost:4000/api
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | – (required) |
| `JWT_SECRET` | secret for signing tokens | – (required) |
| `JWT_EXPIRES_IN` | token lifetime | `1d` |
| `PORT` | API port | `4000` |
| `CORS_ORIGIN` | allowed frontend origin | `http://localhost:5173` |

Seeded admin login: `admin@example.com` / `admin123`. New sign-ups are regular users.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:4000/api
npm run dev                   # http://localhost:5173
```

## API

The full contract, including models and error codes, is in [docs/API.md](docs/API.md).

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/events`, `/api/events/search` | logged in |
| POST / PUT / DELETE | `/api/events`, `/api/events/:id` | admin |
| POST | `/api/events/:id/book` | logged in |
| POST | `/api/events/:id/add-seats` | admin |
| GET | `/api/bookings/me` | logged in |
| POST | `/api/bookings/:id/cancel` | booking owner |

Errors always have the shape `{ "error": { "code": "...", "message": "..." } }`.

### How the business rules are enforced

- **Unique event code:** checked on create and update, and backed by a unique index. A duplicate returns 409 `DUPLICATE_EVENT_CODE`.
- **Ticket count:** must be a whole number from 1 up to the seats available. Otherwise the request fails with 400 `INVALID_TICKET_COUNT` or 409 `INSUFFICIENT_SEATS`, and seats don't change.
- **No overselling:** seats are decremented with a conditional update (`seatsAvailable >= tickets`) inside a transaction. Concurrent bookings are covered by a test.
- **No past events:** booking or cancelling after the event starts returns 400 `EVENT_ALREADY_STARTED`.
- **Booking record:** stores the user, event, tickets, total price (price at booking time × tickets), booking time and status.
- **Cancellation:** only the owner can cancel (otherwise 403), and only once (400 `BOOKING_ALREADY_CANCELLED`). Cancelling returns the tickets to the event.

## Tests

```bash
cd backend && npm test -- --coverage   # 99 tests, in-memory MongoDB, never touches Atlas
cd frontend && npm test                # 44 tests
```

| Suite | Result | Coverage |
| --- | --- | --- |
| Backend (Jest) | 99 passed, 9 suites | 99.67% statements, 96.7% branches, 100% functions, 100% lines |
| Frontend (Vitest) | 44 passed, 11 files | – |

Full output: [backend/test-report.txt](backend/test-report.txt), [frontend/test-report.txt](frontend/test-report.txt).

## Screenshots

<!-- TODO: add screenshots to docs/screenshots/ and link them here -->

| Events | Booking | My Bookings | Admin |
| --- | --- | --- | --- |
| ![Events](docs/screenshots/events.png) | ![Booking](docs/screenshots/booking.png) | ![My bookings](docs/screenshots/bookings.png) | ![Admin](docs/screenshots/admin.png) |

## My AI Usage

### Tools used

- **Claude Code (Claude Opus 5.5)**, in the VS Code extension.

### How I used it

- **Planning:** I asked Claude to propose the stack and folder structure. Before any code was written, it drafted the API contract in `docs/API.md`, so the backend and frontend could be built against the same spec.
- **Parallel agents:** Claude ran two sub-agents at the same time, one for the backend and one for the frontend.
  - The backend agent worked test-first: it wrote a failing test, committed it, made it pass, committed again, then refactored. That produced the `test:` → `feat:` → `refactor:` sequence in the history.
  - The frontend agent built the React app against the contract and was told not to commit, so the two agents wouldn't collide in git.
- **Design direction:** I pointed Claude at the colour palette, fonts and ticket-card style from my own earlier prototype, and it applied that theme.
- **Database change:** partway through, I asked to switch storage from SQLite to MongoDB Atlas. The migration is a separate commit (`feat!: migrate persistence from SQLite to MongoDB`). Tests run on an in-memory MongoDB replica set, so they never touch the real database.
- **Verification:** Claude ran a smoke test against the live API on Atlas: register, login, create an event, reject a duplicate code, book, reject invalid ticket counts, search, cancel, reject a second cancel, add seats and delete.
- **Commit trailers:** every commit Claude made ends with a `Co-authored-by: Claude` trailer. Commits without the trailer are changes I made myself.

### Reflection

<!-- Write this part yourself: what worked, what you had to correct or check, what you learned,
     and how you would use AI differently next time. -->

The full chat history is in [prompts/](prompts/).
