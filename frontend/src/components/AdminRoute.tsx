import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ProtectedRoute } from './ProtectedRoute';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return <ProtectedRoute>{isAdmin ? children : <Navigate to="/" replace />}</ProtectedRoute>;
}
