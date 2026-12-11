import jwt from 'jsonwebtoken';
import { env } from '../../src/config/env';
import { signToken, verifyToken } from '../../src/lib/token';

const userId = 'aaaaaaaaaaaaaaaaaaaaaaaa';

describe('token', () => {
  it('round-trips the user id and role', () => {
    expect(verifyToken(signToken({ userId, role: 'ADMIN' }))).toEqual({ userId, role: 'ADMIN' });
  });

  it('rejects a token signed with another secret', () => {
    const forged = jwt.sign({ sub: userId, role: 'ADMIN' }, 'some-other-secret');

    expect(verifyToken(forged)).toBeNull();
  });

  it('rejects a token whose subject is not an ObjectId', () => {
    const token = jwt.sign({ sub: '42', role: 'USER' }, env.JWT_SECRET);

    expect(verifyToken(token)).toBeNull();
  });

  it('rejects a token whose payload is a bare string', () => {
    expect(verifyToken(jwt.sign('just-a-string', env.JWT_SECRET))).toBeNull();
  });
});
