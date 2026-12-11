import type { Booking, Event, EventInput, EventSearchParams } from '../types';
import { request } from './client';

export const listEvents = () => request<Event[]>('/events');

export const searchEvents = (params: EventSearchParams) =>
  request<Event[]>('/events/search', { query: { ...params } });

export const createEvent = (input: EventInput) =>
  request<Event>('/events', { method: 'POST', body: input });

export const updateEvent = (id: string, input: Partial<EventInput>) =>
  request<Event>(`/events/${id}`, { method: 'PUT', body: input });

export const deleteEvent = (id: string) => request<void>(`/events/${id}`, { method: 'DELETE' });

export const bookEvent = (id: string, tickets: number) =>
  request<Booking>(`/events/${id}/book`, { method: 'POST', body: { tickets } });

export const addSeats = (id: string, seats: number) =>
  request<Event>(`/events/${id}/add-seats`, { method: 'POST', body: { seats } });
