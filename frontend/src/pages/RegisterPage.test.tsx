import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import { ApiError } from '../api/client';
import { renderWithProviders } from '../test/render';
import { RegisterPage } from './RegisterPage';

vi.mock('../api/auth');
const register = vi.mocked(authApi.register);

async function fill(password = 'secret1', confirm = password) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Full name'), 'Asha Rao');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(screen.getByLabelText('Confirm password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  it('enforces password length and confirmation', async () => {
    renderWithProviders(<RegisterPage />);
    await fill('abc', 'abd');
    expect(screen.getByText('Password must be at least 6 characters.')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('shows EMAIL_TAKEN against the email field', async () => {
    register.mockRejectedValue(new ApiError(409, 'EMAIL_TAKEN', 'Email taken'));
    renderWithProviders(<RegisterPage />);
    await fill();
    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
});
