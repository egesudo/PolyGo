import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

interface RequireSessionProps {
  session: unknown;
  isChecking: boolean;
  children: ReactNode;
}

/** Renders children only with a session (anonymous guests allowed); otherwise sends the visitor to /auth?next=… */
export default function RequireSession({ session, isChecking, children }: RequireSessionProps) {
  const location = useLocation();
  if (isChecking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-black border-t-transparent" />
      </div>
    );
  }
  if (!session) {
    const next = location.pathname + location.search;
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />;
  }
  return <>{children}</>;
}
