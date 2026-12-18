import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AtSign, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/form';
import { apiPost, apiError } from '@/lib/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'reset'
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [devCode, setDevCode] = useState('');
  const [loading, setLoading] = useState(false);

  const request = async (ev) => {
    ev.preventDefault();
    if (!identifier.trim()) return toast.error('Enter your registered email');
    setLoading(true);
    try {
      const res = await apiPost('/auth/forgot-password', { identifier: identifier.trim() });
      if (res.data?.devCode) setDevCode(res.data.devCode);
      toast.success('If that account exists, a reset code has been sent to its email');
      setStep('reset');
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const reset = async (ev) => {
    ev.preventDefault();
    if (code.length !== 6) return toast.error('Enter the 6-digit code from your email');
    if (password.length < 8) return toast.error('New password must be at least 8 characters');
    setLoading(true);
    try {
      await apiPost('/auth/reset-password', { identifier: identifier.trim(), code, password });
      toast.success('Password updated — please sign in');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Invalid or expired code'));
    } finally {
      setLoading(false);
    }
  };

  if (step === 'request') {
    return (
      <AuthLayout title="Forgot your password?" subtitle="Enter your registered email and we'll send you a 6-digit reset code.">
        <form onSubmit={request} className="space-y-4" noValidate>
          <Field label="Registered email" required>
            <Input icon={AtSign} placeholder="you@example.com" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Send reset code <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset your password" subtitle={`Enter the code sent to ${identifier} and choose a new password.`}>
      <form onSubmit={reset} className="space-y-4" noValidate>
        <Field label="6-digit code" required>
          <Input inputMode="numeric" maxLength={6} placeholder="______" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className="tracking-[0.5em] text-center font-mono text-lg" />
        </Field>
        {devCode && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
            <ShieldCheck className="h-4 w-4" /> Dev code: <span className="font-mono font-bold">{devCode}</span>
          </div>
        )}
        <Field label="New password" required>
          <PasswordInput placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Update password</Button>
      </form>
      <div className="mt-6 flex items-center justify-between text-sm">
        <button onClick={() => setStep('request')} className="text-muted-foreground hover:text-foreground">← Use a different email</button>
        <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
