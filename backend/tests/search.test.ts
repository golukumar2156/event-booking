import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDb } from './helpers/db';
import { createEvent, daysFromNow } from './helpers/events';
import { type AuthedUser, createUser } from './helpers/users';

const app = createApp();
let user: AuthedUser;

const search = (query: Record<string, string | number>) =>
  request(app).get('/api/events/search').set(user.auth).query(query);

const codes = (body: { code: string }[]) => body.map((e) => e.code);

beforeEach(async () => {
  await resetDb();
  user = await createUser();
  await createEvent({
    code: 'JAZZ',
    name: 'Jazz Under The Stars',
    venue: 'Riverside Park',
    category: 'CONCERT',
    startsAt: daysFromNow(5),
    price: 30,
  });
  await createEvent({
    code: 'DEVCONF',
    name: 'DevConf 2027',
    venue: 'Expo Centre',
    category: 'CONFERENCE',
    startsAt: daysFromNow(40),
    price: 250,
  });
  await createEvent({
    code: 'FINAL',
    name: 'Cup Final',
    venue: 'National Stadium',
    category: 'SPORTS',
    startsAt: daysFromNow(15),
    price: 80,
  });
  await createEvent({
    code: 'OLDJAZZ',
    name: 'Jazz Classics',
    venue: 'Riverside Hall',
    category: 'CONCERT',
    startsAt: daysFromNow(-10),
    price: 20,
  });
});
afterAll(() => prisma.$disconnect());

describe('GET /api/events/search', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events/search');

    expect(res.status).toBe(401);
  });

  it('returns every event, past included, sorted by startsAt when no filters are given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(codes(res.body)).toEqual(['OLDJAZZ', 'JAZZ', 'FINAL', 'DEVCONF']);
  });

  it('matches q against the name case-insensitively', async () => {
    const res = await search({ q: 'jAzZ' });

    expect(codes(res.body)).toEqual(['OLDJAZZ', 'JAZZ']);
  });

  it('treats regex metacharacters in q literally', async () => {
    await createEvent({ code: 'CPP', name: 'C++ Summit (Online)', startsAt: daysFromNow(3) });

    const ok = await search({ q: 'c++ summit (' });
    const wildcard = await search({ q: '.*' });

    expect(codes(ok.body)).toEqual(['CPP']);
    expect(wildcard.body).toEqual([]);
  });

  it('matches venue as a contains filter', async () => {
    const res = await search({ venue: 'riverside' });

    expect(codes(res.body)).toEqual(['OLDJAZZ', 'JAZZ']);
  });

  it('filters by exact category', async () => {
    const res = await search({ category: 'SPORTS' });

    expect(codes(res.body)).toEqual(['FINAL']);
  });

  it('excludes past events when from is given', async () => {
    const res = await search({ q: 'jazz', from: new Date().toISOString() });

    expect(codes(res.body)).toEqual(['JAZZ']);
  });

  it('bounds startsAt with from and to', async () => {
    const res = await search({
      from: daysFromNow(1).toISOString(),
      to: daysFromNow(20).toISOString(),
    });

    expect(codes(res.body)).toEqual(['JAZZ', 'FINAL']);
  });

  it('treats a date-only to as inclusive of that whole day', async () => {
    const finalDay = daysFromNow(15).toISOString().slice(0, 10);

    const res = await search({ from: finalDay, to: finalDay });

    expect(codes(res.body)).toEqual(['FINAL']);
  });

  it('filters by an inclusive price range', async () => {
    const res = await search({ minPrice: 30, maxPrice: 80 });

    expect(codes(res.body)).toEqual(['JAZZ', 'FINAL']);
  });

  it('combines filters', async () => {
    const res = await search({ category: 'CONCERT', maxPrice: 25 });

    expect(codes(res.body)).toEqual(['OLDJAZZ']);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ q: 'opera' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['unknown category', { category: 'OPERA' }],
    ['invalid from date', { from: 'yesterday' }],
    ['non-numeric price', { minPrice: 'cheap' }],
    ['minPrice above maxPrice', { minPrice: 100, maxPrice: 10 }],
  ])('rejects %s with 400 VALIDATION_ERROR', async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
