import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AtSign, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/form';
import { apiPost, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';

// Account activation for guest-checkout customers: they bought a plan without an
// account, so here they verify their email and set a password to sign in and
// reach their dashboard. Also works for social-only accounts (no password yet).
export default function Activate() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [params] = useSearchParams();
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [email, setEmail] = useState(params.get('email') || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [devCode, setDevCode] = useState('');
  const [loading, setLoading] = useState(false);

  const request = async (ev) => {
    ev.preventDefault();
    if (!email.trim()) return toast.error('Enter the email you used at checkout');
    setLoading(true);
    try {
      const res = await apiPost('/auth/activate-request', { email: email.trim() });
      if (res.data?.devCode) setDevCode(res.data.devCode);
      toast.success('If that account exists, a verification code has been sent to its email');
      setStep('verify');
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const activate = async (ev) => {
    ev.preventDefault();
    if (code.length !== 6) return toast.error('Enter the 6-digit code from your email');
    if (password.length < 8) return toast.error('Password must be at least 8 characters');
    setLoading(true);
    try {
      const res = await apiPost('/auth/activate', { email: email.trim(), code, password });
      login(res.data.accessToken, res.data.member);
      toast.success('Your account is ready — welcome!');
      navigate('/account/card', { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Invalid or expired code'));
    } finally {
      setLoading(false);
    }
  };

  if (step === 'request') {
    return (
      <AuthLayout title="Set up your login" subtitle="Just bought a plan? Enter your email and we'll send a 6-digit code to verify it's you.">
        <form onSubmit={request} className="space-y-4" noValidate>
          <Field label="Email used at checkout" required>
            <Input icon={AtSign} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Send verification code <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verify & set a password" subtitle={`Enter the code sent to ${email} and choose a password to access your dashboard.`}>
      <form onSubmit={activate} className="space-y-4" noValidate>
        <Field label="6-digit code" required>
          <Input inputMode="numeric" maxLength={6} placeholder="______" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className="tracking-[0.5em] text-center font-mono text-lg" />
        </Field>
        {devCode && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
            <ShieldCheck className="h-4 w-4" /> Dev code: <span className="font-mono font-bold">{devCode}</span>
          </div>
        )}
        <Field label="Create a password" required>
          <PasswordInput placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Access my dashboard</Button>
      </form>
      <div className="mt-6 flex items-center justify-between text-sm">
        <button onClick={() => setStep('request')} className="text-muted-foreground hover:text-foreground">← Use a different email</button>
        <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
