import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth.jsx';
import { Spinner } from '@/components/ui/primitives';

function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function RequireAuth({ children, admin = false }) {
  const { isAuthed, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (admin && !isAdmin) return <Navigate to="/account" replace />;
  return children;
}

export function RequireGuest({ children }) {
  const { isAuthed, isAdmin, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (isAuthed) return <Navigate to={isAdmin ? '/admin' : '/account'} replace />;
  return children;
}
