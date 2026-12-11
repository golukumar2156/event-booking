import type { Booking } from '../types';
import { request } from './client';

export const myBookings = () => request<Booking[]>('/bookings/me');

export const cancelBooking = (id: number) =>
  request<Booking>(`/bookings/${id}/cancel`, { method: 'POST' });
