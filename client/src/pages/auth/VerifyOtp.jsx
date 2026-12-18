import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { apiPost, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const { login } = useAuth();
  const memberId = params.get('memberId');
  const next = params.get('next') || '';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const refs = useRef([]);

  useEffect(() => { if (!memberId) navigate('/register', { replace: true }); }, [memberId, navigate]);
  useEffect(() => { if (cooldown <= 0) return; const t = setTimeout(() => setCooldown((c) => c - 1), 1000); return () => clearTimeout(t); }, [cooldown]);

  const code = digits.join('');

  const onChange = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1);
    setDigits((prev) => { const n = [...prev]; n[i] = d; return n; });
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };
  const onPaste = (e) => {
    const txt = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (txt.length) { setDigits(txt.padEnd(6, '').split('').slice(0, 6)); refs.current[Math.min(txt.length, 5)]?.focus(); e.preventDefault(); }
  };

  const submit = async (ev) => {
    ev?.preventDefault();
    if (code.length !== 6) return toast.error('Enter the 6-digit code');
    setLoading(true);
    try {
      const res = await apiPost('/auth/verify-otp', { memberId, code });
      login(res.data.accessToken, res.data.member);
      toast.success('Email verified — welcome!');
      navigate(res.data.member.role === 'admin' ? '/admin' : next || '/account', { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Incorrect or expired code'));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      const res = await apiPost('/auth/resend-otp', { memberId });
      setCooldown(30);
      toast.success('A new code has been sent');
      if (res.data?.devCode) toast.info(`Dev code: ${res.data.devCode}`);
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  return (
    <AuthLayout title="Verify your email" subtitle={`Enter the 6-digit code we sent to ${state?.email || 'your email'}. Check spam if you don't see it.`}>
      <form onSubmit={submit}>
        <div className="flex justify-between gap-2" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={d}
              onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              inputMode="numeric"
              maxLength={1}
              className="h-14 w-full rounded-xl border border-input bg-white text-center text-xl font-bold text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 dark:bg-white/[0.04]"
            />
          ))}
        </div>

        {state?.devCode && (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
            <ShieldCheck className="h-4 w-4" /> Dev code: <span className="font-mono font-bold">{state.devCode}</span>
          </div>
        )}

        <Button type="submit" size="lg" className="mt-6 w-full" loading={loading}>Verify & continue</Button>
      </form>

      <div className="mt-6 text-center text-sm text-muted-foreground">
        Didn't get it?{' '}
        {cooldown > 0 ? (
          <span>Resend in {cooldown}s</span>
        ) : (
          <button onClick={resend} className="font-semibold text-primary hover:underline">Resend code</button>
        )}
      </div>
      <p className="mt-3 text-center text-sm"><Link to="/register" className="text-muted-foreground hover:text-foreground">← Back to sign up</Link></p>
    </AuthLayout>
  );
}
