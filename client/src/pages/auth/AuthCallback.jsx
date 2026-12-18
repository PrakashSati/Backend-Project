import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/primitives';
import { useAuth } from '@/lib/auth.jsx';

// Landing spot after a social sign-in. The OAuth callback set the session
// cookie server-side; AuthProvider's silent refresh (on this fresh page load)
// picks it up — we just wait for it and route the member onward.
export default function AuthCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { member, loading } = useAuth();
  const done = useRef(false);

  useEffect(() => {
    if (loading || done.current) return;
    done.current = true;
    if (member) {
      toast.success(`Welcome, ${member.name.split(' ')[0]}!`);
      navigate(member.role === 'admin' ? '/admin' : params.get('next') || '/account', { replace: true });
    } else {
      toast.error('Sign-in failed. Please try again.');
      navigate('/login', { replace: true });
    }
  }, [loading, member]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="h-8 w-8" />
        <p className="text-sm text-muted-foreground">Signing you in…</p>
      </div>
    </div>
  );
}
