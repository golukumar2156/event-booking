import { describe, expect, it } from 'vitest';
import { validateEventForm, validateLogin, validateRegister, validateTickets } from './validation';

describe('auth validation', () => {
  it('requires a valid email and password on login', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email is required.',
      password: 'Password is required.',
    });
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toMatch(/valid email/);
    expect(validateLogin({ email: 'a@b.co', password: 'x' })).toEqual({});
  });

  it('checks name, password length and confirmation on register', () => {
    const errors = validateRegister({
      name: ' ',
      email: 'a@b.co',
      password: '123',
      confirm: '1234',
    });
    expect(errors.name).toBeDefined();
    expect(errors.password).toMatch(/at least 6/);
    expect(errors.confirm).toMatch(/do not match/);
    expect(
      validateRegister({ name: 'Asha', email: 'a@b.co', password: 'secret', confirm: 'secret' }),
    ).toEqual({});
  });
});

describe('validateTickets', () => {
  it.each([
    ['', 5, /how many/],
    ['0', 5, /at least 1/],
    ['1.5', 5, /whole number/],
    ['6', 5, /Only 5 seats left/],
    ['2', 1, /Only 1 seat left/],
  ])('rejects %j with max %i', (raw, max, msg) => {
    expect(validateTickets(raw, max)).toMatch(msg);
  });

  it('accepts counts within range', () => {
    expect(validateTickets('1', 5)).toBeNull();
    expect(validateTickets('5', 5)).toBeNull();
  });
});

describe('validateEventForm', () => {
  const valid = {
    code: 'ROCK-1',
    name: 'Rock',
    venue: 'Hall',
    category: 'CONCERT' as const,
    startsAt: '2099-01-01T19:00',
    price: '100',
    seatsAvailable: '10',
  };

  it('accepts a valid form', () => {
    expect(validateEventForm(valid, { isEdit: false })).toEqual({});
  });

  it('flags missing and invalid fields', () => {
    const errors = validateEventForm(
      { ...valid, code: 'has space', category: '', price: '-1', seatsAvailable: '2.5' },
      { isEdit: false },
    );
    expect(Object.keys(errors).sort()).toEqual(['category', 'code', 'price', 'seatsAvailable']);
  });

  it('rejects past start dates only for new events', () => {
    const past = { ...valid, startsAt: '2000-01-01T10:00' };
    expect(validateEventForm(past, { isEdit: false }).startsAt).toBeDefined();
    expect(validateEventForm(past, { isEdit: true }).startsAt).toBeUndefined();
  });
});
