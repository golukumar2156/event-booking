import request from 'supertest';
import { createApp } from '../src/app';
import { MISSING_ID, prisma, resetDb } from './helpers/db';
import { createEvent, daysFromNow } from './helpers/events';
import { createAdmin, createUser } from './helpers/users';

const app = createApp();

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe('GET /api/events', () => {
  it('returns 401 UNAUTHORIZED without a token', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 UNAUTHORIZED for an invalid token', async () => {
    const res = await request(app)
      .get('/api/events')
      .set('Authorization', 'Bearer not.a.valid.token');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 UNAUTHORIZED when the token user no longer exists', async () => {
    const { user, auth } = await createUser();
    await prisma.user.delete({ where: { id: user.id } });

    const res = await request(app).get('/api/events').set(auth);

    expect(res.status).toBe(401);
  });

  it('returns only upcoming events sorted by startsAt ascending', async () => {
    const { auth } = await createUser();
    await createEvent({ code: 'LATER', startsAt: daysFromNow(30) });
    await createEvent({ code: 'PAST', startsAt: daysFromNow(-1) });
    await createEvent({ code: 'SOON', startsAt: daysFromNow(2) });

    const res = await request(app).get('/api/events').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('serialises events with the contract fields', async () => {
    const { auth } = await createUser();
    await createEvent({ code: 'JAZZ-1', price: 19.99 });

    const res = await request(app).get('/api/events').set(auth);

    expect(res.body[0]).toEqual({
      id: expect.any(String),
      code: 'JAZZ-1',
      name: expect.any(String),
      venue: 'Town Hall',
      category: 'CONCERT',
      startsAt: expect.any(String),
      price: 19.99,
      seatsAvailable: 100,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });
});

const newEvent = () => ({
  code: 'ROCK-2027',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'CONCERT',
  startsAt: daysFromNow(20).toISOString(),
  price: 49.5,
  seatsAvailable: 200,
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const { auth } = await createAdmin();
    const body = newEvent();

    const res = await request(app).post('/api/events').set(auth).send(body);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ ...body, id: expect.any(String) });
  });

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const res = await request(app).post('/api/events').send(newEvent());

    expect(res.status).toBe(401);
  });

  it('returns 403 FORBIDDEN for a regular user', async () => {
    const { auth } = await createUser();

    const res = await request(app).post('/api/events').set(auth).send(newEvent());

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(await prisma.event.count()).toBe(0);
  });

  it('rejects a code already used by another event with 409 DUPLICATE_EVENT_CODE', async () => {
    const { auth } = await createAdmin();
    await createEvent({ code: 'ROCK-2027' });

    const res = await request(app).post('/api/events').set(auth).send(newEvent());

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it.each([
    ['missing name', { name: undefined }],
    ['unknown category', { category: 'OPERA' }],
    ['negative price', { price: -1 }],
    ['fractional seats', { seatsAvailable: 1.5 }],
    ['negative seats', { seatsAvailable: -3 }],
    ['invalid date', { startsAt: 'next tuesday' }],
  ])('rejects %s with 400 VALIDATION_ERROR', async (_label, override) => {
    const { auth } = await createAdmin();

    const res = await request(app)
      .post('/api/events')
      .set(auth)
      .send({ ...newEvent(), ...override });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update any subset of fields', async () => {
    const { auth } = await createAdmin();
    const event = await createEvent({ code: 'OLD', price: 10 });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth)
      .send({ name: 'Renamed', price: 12.5 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, code: 'OLD', name: 'Renamed', price: 12.5 });
  });

  it('accepts the event keeping its own code', async () => {
    const { auth } = await createAdmin();
    const event = await createEvent({ code: 'SAME' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth)
      .send({ code: 'SAME', name: 'Still same code' });

    expect(res.status).toBe(200);
    expect(res.body.code).toBe('SAME');
  });

  it("rejects another event's code with 409 DUPLICATE_EVENT_CODE", async () => {
    const { auth } = await createAdmin();
    await createEvent({ code: 'TAKEN' });
    const event = await createEvent({ code: 'MINE' });

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ code: 'TAKEN' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).code).toBe('MINE');
  });

  it('returns 403 FORBIDDEN for a regular user', async () => {
    const { auth } = await createUser();
    const event = await createEvent();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ name: 'X' });

    expect(res.status).toBe(403);
  });

  it('returns 404 NOT_FOUND for an unknown event', async () => {
    const { auth } = await createAdmin();

    const res = await request(app).put(`/api/events/${MISSING_ID}`).set(auth).send({ name: 'X' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 404 NOT_FOUND for a malformed id', async () => {
    const { auth } = await createAdmin();

    const res = await request(app)
      .put('/api/events/not-an-object-id')
      .set(auth)
      .send({ name: 'X' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 VALIDATION_ERROR for invalid field values', async () => {
    const { auth } = await createAdmin();
    const event = await createEvent();

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth)
      .send({ seatsAvailable: -5 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event, cascading its bookings', async () => {
    const { auth } = await createAdmin();
    const { user } = await createUser();
    const event = await createEvent();
    await prisma.booking.create({
      data: { userId: user.id, eventId: event.id, tickets: 2, totalPrice: 100 },
    });

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth);

    expect(res.status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('returns 403 FORBIDDEN for a regular user', async () => {
    const { auth } = await createUser();
    const event = await createEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const event = await createEvent();

    const res = await request(app).delete(`/api/events/${event.id}`);

    expect(res.status).toBe(401);
  });

  it('returns 404 NOT_FOUND for an unknown event', async () => {
    const { auth } = await createAdmin();

    const res = await request(app).delete(`/api/events/${MISSING_ID}`).set(auth);

    expect(res.status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('lets an admin increase seatsAvailable', async () => {
    const { auth } = await createAdmin();
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth)
      .send({ seats: 15 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, seatsAvailable: 25 });
  });

  it('returns 403 FORBIDDEN for a regular user', async () => {
    const { auth } = await createUser();
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth)
      .send({ seats: 5 });

    expect(res.status).toBe(403);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(
      10,
    );
  });

  it('returns 404 NOT_FOUND for an unknown event', async () => {
    const { auth } = await createAdmin();

    const res = await request(app)
      .post(`/api/events/${MISSING_ID}/add-seats`)
      .set(auth)
      .send({ seats: 5 });

    expect(res.status).toBe(404);
  });

  it.each([
    ['zero', 0],
    ['negative', -2],
    ['fractional', 2.5],
    ['string', '5'],
    ['missing', undefined],
  ])('rejects %s seats with 400 VALIDATION_ERROR', async (_label, seats) => {
    const { auth } = await createAdmin();
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth)
      .send({ seats });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
