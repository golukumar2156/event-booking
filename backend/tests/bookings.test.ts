import request from 'supertest';
import { createApp } from '../src/app';
import { MISSING_ID, prisma, resetDb } from './helpers/db';
import { createEvent, daysFromNow } from './helpers/events';
import { createUser } from './helpers/users';

const app = createApp();

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, snapshots the total price and decrements seats', async () => {
    const { user, auth } = await createUser();
    const event = await createEvent({ price: 19.99, seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPrice: 59.97,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
      cancelledAt: null,
      event: { id: event.id, seatsAvailable: 7 },
    });
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it('rounds the total price to two decimals', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ price: 0.1 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 3 });

    expect(res.body.totalPrice).toBe(0.3);
  });

  it('keeps the price snapshot when the event price later changes', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ price: 10 });
    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 2 });

    await prisma.event.update({ where: { id: event.id }, data: { price: 99 } });

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: booked.body.id } });
    expect(stored.totalPrice).toBe(20);
  });

  it('allows booking exactly the remaining seats', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ seatsAvailable: 4 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 4 });

    expect(res.status).toBe(201);
    expect(await seatsLeft(event.id)).toBe(0);
  });

  it.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 1.5],
    ['string', '2'],
    ['missing', undefined],
  ])(
    'rejects %s tickets with 400 INVALID_TICKET_COUNT and leaves seats untouched',
    async (_l, tickets) => {
      const { auth } = await createUser();
      const event = await createEvent({ seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(auth)
        .send({ tickets });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_TICKET_COUNT');
      expect(await seatsLeft(event.id)).toBe(10);
      expect(await prisma.booking.count()).toBe(0);
    },
  );

  it('rejects more tickets than available with 409 INSUFFICIENT_SEATS', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ seatsAvailable: 2 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 3 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
    expect(await seatsLeft(event.id)).toBe(2);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects booking an event that already started with 400 EVENT_ALREADY_STARTED', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ startsAt: daysFromNow(-1), seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(auth)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('returns 404 NOT_FOUND for an unknown event', async () => {
    const { auth } = await createUser();

    const res = await request(app)
      .post(`/api/events/${MISSING_ID}/book`)
      .set(auth)
      .send({ tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });

  it('never oversells when bookings race for the last seats', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const buyers = await Promise.all(Array.from({ length: 6 }, () => createUser()));

    const results = await Promise.all(
      buyers.map(({ auth }) =>
        request(app).post(`/api/events/${event.id}/book`).set(auth).send({ tickets: 3 }),
      ),
    );

    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 201, 201, 409, 409, 409]);
    expect(await seatsLeft(event.id)).toBe(1);
    expect(await prisma.booking.count()).toBe(3);
  });
});

describe('GET /api/bookings/me', () => {
  it("returns only the caller's bookings, newest first, with their events", async () => {
    const me = await createUser();
    const someoneElse = await createUser();
    const first = await createEvent({ code: 'FIRST' });
    const second = await createEvent({ code: 'SECOND' });
    await request(app).post(`/api/events/${first.id}/book`).set(me.auth).send({ tickets: 1 });
    await request(app).post(`/api/events/${second.id}/book`).set(me.auth).send({ tickets: 2 });
    await request(app)
      .post(`/api/events/${first.id}/book`)
      .set(someoneElse.auth)
      .send({ tickets: 1 });

    const res = await request(app).get('/api/bookings/me').set(me.auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((b: { event: { code: string } }) => b.event.code)).toEqual([
      'SECOND',
      'FIRST',
    ]);
    expect(res.body.every((b: { userId: string }) => b.userId === me.user.id)).toBe(true);
  });

  it('returns an empty list for a user without bookings', async () => {
    const { auth } = await createUser();

    const res = await request(app).get('/api/bookings/me').set(auth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});

describe('malformed ids', () => {
  it('returns 404 NOT_FOUND when booking with a malformed event id', async () => {
    const { auth } = await createUser();

    const res = await request(app).post('/api/events/12345/book').set(auth).send({ tickets: 1 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
