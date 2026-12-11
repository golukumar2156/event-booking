import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDb } from './helpers/db';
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
      id: expect.any(Number),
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
    expect(res.body).toMatchObject({ ...body, id: expect.any(Number) });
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
