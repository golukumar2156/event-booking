# API Contract

Base URL: `http://localhost:4000/api`. All bodies are JSON. Protected routes need `Authorization: Bearer <token>`.

## Error shape

Every error response is `{ "error": { "code": string, "message": string } }`.

| Status | code examples |
| --- | --- |
| 400 | `VALIDATION_ERROR`, `INVALID_TICKET_COUNT`, `EVENT_ALREADY_STARTED`, `BOOKING_ALREADY_CANCELLED` |
| 401 | `UNAUTHORIZED`, `INVALID_CREDENTIALS` |
| 403 | `FORBIDDEN` |
| 404 | `NOT_FOUND` |
| 409 | `DUPLICATE_EVENT_CODE`, `EMAIL_TAKEN`, `INSUFFICIENT_SEATS` |

## Models

```ts
User    { id: string; name: string; email: string; role: "USER" | "ADMIN" }
Event   { id: string; code: string; name: string; venue: string;
          category: "CONCERT" | "CONFERENCE" | "SPORTS" | "THEATRE";
          startsAt: string /* ISO */; price: number; seatsAvailable: number;
          createdAt: string; updatedAt: string }
Booking { id: string; userId: string; eventId: string; tickets: number;
          totalPrice: number; status: "CONFIRMED" | "CANCELLED";
          bookedAt: string; cancelledAt: string | null; event: Event }
```

## Endpoints

| Method | Path | Auth | Body / query | Success |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | – | `{ name, email, password }` (password min 6) | 201 `{ token, user }` |
| POST | `/auth/login` | – | `{ email, password }` | 200 `{ token, user }` |
| GET | `/events` | user | – | 200 `Event[]` upcoming only, sorted by `startsAt` |
| GET | `/events/search` | user | `?q=&venue=&category=&from=&to=&minPrice=&maxPrice=` | 200 `Event[]` |
| POST | `/events` | admin | `{ code, name, venue, category, startsAt, price, seatsAvailable }` | 201 `Event` |
| PUT | `/events/:id` | admin | any subset of the create fields | 200 `Event` |
| DELETE | `/events/:id` | admin | – | 204 |
| POST | `/events/:id/book` | user | `{ tickets }` integer ≥ 1 | 201 `Booking` |
| POST | `/events/:id/add-seats` | admin | `{ seats }` integer ≥ 1 | 200 `Event` |
| GET | `/bookings/me` | user | – | 200 `Booking[]` newest first |
| POST | `/bookings/:id/cancel` | owner | – | 200 `Booking` |

`q` matches the event name (case-insensitive contains). `venue` is a contains match too.
`from`/`to` are ISO dates bounding `startsAt`. Search returns past events as well, unless `from` is given.

All ids are MongoDB ObjectIds serialised as 24-character hex strings. A malformed `:id` in a path returns 404 `NOT_FOUND`, the same as an id that does not exist.
