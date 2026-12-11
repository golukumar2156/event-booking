import request from 'supertest';
import { createApp } from '../src/app';
import { MISSING_ID, prisma, resetDb } from './helpers/db';
import { createEvent, daysFromNow } from './helpers/events';
import { type AuthedUser, createUser } from './helpers/users';

const app = createApp();
let owner: AuthedUser;

beforeEach(async () => {
  await resetDb();
  owner = await createUser();
});
afterAll(() => prisma.$disconnect());

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

async function bookFutureEvent(tickets = 3) {
  const event = await createEvent({ seatsAvailable: 10 });
  const res = await request(app)
    .post(`/api/events/${event.id}/book`)
    .set(owner.auth)
    .send({ tickets });
  return { event, bookingId: res.body.id as string };
}

const cancel = (bookingId: string, auth = owner.auth) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth);

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking, stamps cancelledAt and returns the seats', async () => {
    const { event, bookingId } = await bookFutureEvent(3);
    expect(await seatsLeft(event.id)).toBe(7);

    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: bookingId,
      status: 'CANCELLED',
      cancelledAt: expect.any(String),
      event: { id: event.id, seatsAvailable: 10 },
    });
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('keeps cancelled bookings in the history', async () => {
    const { bookingId } = await bookFutureEvent();
    await cancel(bookingId);

    const res = await request(app).get('/api/bookings/me').set(owner.auth);

    expect(res.body).toHaveLength(1);
    expect(res.body[0].status).toBe('CANCELLED');
  });

  it('rejects a second cancellation with 400 BOOKING_ALREADY_CANCELLED without returning seats twice', async () => {
    const { event, bookingId } = await bookFutureEvent(3);
    await cancel(bookingId);

    const res = await cancel(bookingId);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it("returns 403 FORBIDDEN when cancelling someone else's booking", async () => {
    const { event, bookingId } = await bookFutureEvent(3);
    const stranger = await createUser();

    const res = await cancel(bookingId, stranger.auth);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it('rejects cancelling after the event started with 400 EVENT_ALREADY_STARTED', async () => {
    const { event, bookingId } = await bookFutureEvent(3);
    await prisma.event.update({ where: { id: event.id }, data: { startsAt: daysFromNow(-1) } });

    const res = await cancel(bookingId);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
    expect(await seatsLeft(event.id)).toBe(7);
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(stored.status).toBe('CONFIRMED');
  });

  it('returns 404 NOT_FOUND for an unknown or malformed booking id', async () => {
    expect((await cancel(MISSING_ID)).status).toBe(404);
    expect((await cancel('nope')).status).toBe(404);
  });

  it('returns 401 UNAUTHORIZED without a token', async () => {
    const { bookingId } = await bookFutureEvent();

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`);

    expect(res.status).toBe(401);
  });

  it('only returns seats once when the same booking is cancelled concurrently', async () => {
    const { event, bookingId } = await bookFutureEvent(3);

    const results = await Promise.all([cancel(bookingId), cancel(bookingId), cancel(bookingId)]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 400, 400]);
    expect(await seatsLeft(event.id)).toBe(10);
  });
});
