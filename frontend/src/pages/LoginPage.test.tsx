import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import { ApiError } from '../api/client';
import { renderWithProviders } from '../test/render';
import { LoginPage } from './LoginPage';

vi.mock('../api/auth');
const login = vi.mocked(authApi.login);

beforeEach(() => {
  login.mockReset();
});

describe('LoginPage', () => {
  it('validates fields before calling the API', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('shows the server error for bad credentials', async () => {
    const user = userEvent.setup();
    login.mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'));
    renderWithProviders(<LoginPage />);
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/email and password/i);
  });

  it('stores the session on success', async () => {
    const user = userEvent.setup();
    login.mockResolvedValue({
      token: 'tok',
      user: { id: '64b7f0c2a1e4d3b2c1a09fa1', name: 'Asha', email: 'a@b.co', role: 'USER' },
    });
    renderWithProviders(<LoginPage />);
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(localStorage.getItem('eb.token')).toBe('tok'));
    expect(login).toHaveBeenCalledWith({ email: 'a@b.co', password: 'secret1' });
  });
});
