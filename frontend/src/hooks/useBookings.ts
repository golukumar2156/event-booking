import { useAsync } from './useAsync';
import { myBookings } from '../api/bookings';

export function useBookings() {
  const result = useAsync(myBookings);
  return { ...result, bookings: result.data ?? [] };
}
