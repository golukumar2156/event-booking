import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeEvent, PAST } from '../../test/fixtures';
import { BookButton } from './BookButton';

describe('BookButton', () => {
  it('is enabled and calls onBook for a bookable event', async () => {
    const onBook = vi.fn();
    render(<BookButton event={makeEvent()} onBook={onBook} />);
    const btn = screen.getByRole('button', { name: /book tickets for indie night/i });
    expect(btn).toBeEnabled();
    expect(btn).toHaveTextContent('Book now');
    await userEvent.click(btn);
    expect(onBook).toHaveBeenCalledOnce();
  });

  it('is disabled with "Sold out" when no seats remain', () => {
    render(<BookButton event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent('Sold out');
  });

  it('is disabled with "Event started" once the event has begun', () => {
    render(<BookButton event={makeEvent({ startsAt: PAST() })} onBook={vi.fn()} />);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent('Event started');
  });
});
