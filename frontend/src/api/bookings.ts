import type { Booking } from '../types';
import { request } from './client';

export const myBookings = () => request<Booking[]>('/bookings/me');

export const cancelBooking = (id: string) =>
  request<Booking>(`/bookings/${id}/cancel`, { method: 'POST' });
