import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDb } from './helpers/db';
import { createEvent, daysFromNow } from './helpers/events';
import { createUser } from './helpers/users';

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
