import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, TOKEN_KEY, buildUrl, onUnauthorized, request } from './client';

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
  onUnauthorized(null);
});

describe('api client', () => {
  it('builds query strings without empty values', () => {
    expect(buildUrl('/events/search', { q: 'rock', venue: '', minPrice: 0, to: undefined })).toBe(
      'http://localhost:4000/api/events/search?q=rock&minPrice=0',
    );
  });

  it('attaches the bearer token and JSON body', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc');
    const fetchMock = mockFetch(201, { id: 1 });
    await request('/events/1/book', { method: 'POST', body: { tickets: 2 } });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer abc');
    expect(headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"tickets":2}');
  });

  it('throws ApiError with the server code and message', async () => {
    mockFetch(409, { error: { code: 'DUPLICATE_EVENT_CODE', message: 'Code exists' } });
    const err = await request('/events', { method: 'POST', body: {} }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 409,
      code: 'DUPLICATE_EVENT_CODE',
      message: 'Code exists',
    });
  });

  it('returns undefined for 204 responses', async () => {
    mockFetch(204, null);
    await expect(request('/events/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('reports network failures as NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(request('/events')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });

  it('calls the unauthorized handler on 401 outside /auth', async () => {
    const handler = vi.fn();
    onUnauthorized(handler);
    mockFetch(401, { error: { code: 'UNAUTHORIZED', message: 'nope' } });
    await request('/bookings/me').catch(() => undefined);
    expect(handler).toHaveBeenCalledTimes(1);

    mockFetch(401, { error: { code: 'INVALID_CREDENTIALS', message: 'bad' } });
    await request('/auth/login', { method: 'POST', body: {} }).catch(() => undefined);
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
