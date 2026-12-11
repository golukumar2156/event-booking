import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../src/errors/AppError';
import { currentUser } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { requireRole } from '../../src/middleware/requireRole';

function fakeResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe('errorHandler', () => {
  it('hides unexpected errors behind a generic 500', () => {
    const res = fakeResponse();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(new Error('db exploded'), {} as Request, res as unknown as Response, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
  });
});

describe('requireRole', () => {
  it('reports 401 when mounted without authenticate', () => {
    const next = jest.fn() as NextFunction;

    requireRole('ADMIN')({} as Request, {} as Response, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
  });
});

describe('currentUser', () => {
  it('throws 401 when the request was not authenticated', () => {
    expect(() => currentUser({} as Request)).toThrow(AppError);
  });
});
