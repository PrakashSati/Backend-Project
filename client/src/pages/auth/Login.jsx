import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AtSign, ArrowRight } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/form';
import SocialButtons from '@/components/auth/SocialButtons';
import { apiPost, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';

const OAUTH_ERRORS = {
  google_not_configured: "Google sign-in isn't enabled yet — please use your email & password.",
  facebook_not_configured: "Facebook sign-in isn't enabled yet — please use your email & password.",
  microsoft_not_configured: "Microsoft sign-in isn't enabled yet — please use your email & password.",
  no_email: "We couldn't get an email address from that provider. Try another sign-in method.",
  denied: 'Sign-in was cancelled.',
  deactivated: 'This account has been deactivated.',
};

export default function Login() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const next = params.get('next') || '';
  const { login } = useAuth();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [loading, setLoading] = useState(false);

  // Surface any error handed back by the social sign-in flow.
  useEffect(() => {
    const err = params.get('oauthError');
    if (!err) return;
    toast.error(OAUTH_ERRORS[err] || 'Social sign-in failed. Please try again.');
    params.delete('oauthError');
    setParams(params, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    if (!form.identifier || !form.password) return toast.error('Enter your email and password');
    setLoading(true);
    try {
      const res = await apiPost('/auth/login', form);
      if (res.data?.needsVerification) {
        toast.info('Please verify your email to continue');
        return navigate(`/verify-otp?memberId=${res.data.memberId}${next ? `&next=${encodeURIComponent(next)}` : ''}`, {
          state: { devCode: res.data.devCode, email: res.data.email },
        });
      }
      login(res.data.accessToken, res.data.member);
      toast.success(`Welcome back, ${res.data.member.name.split(' ')[0]}`);
      const dest = res.data.member.role === 'admin' ? '/admin' : next || '/account';
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your membership and card.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email or mobile" required>
          <Input icon={AtSign} placeholder="you@example.com" value={form.identifier} onChange={set('identifier')} autoComplete="username" />
        </Field>
        <Field label="Password" required>
          <PasswordInput placeholder="Your password" value={form.password} onChange={set('password')} autoComplete="current-password" />
        </Field>
        <div className="-mt-1 text-right">
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">Forgot password?</Link>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Sign in <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <SocialButtons next={next} />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Just bought a plan?{' '}
        <Link to="/activate" className="font-semibold text-primary hover:underline">Set up your login</Link>
      </p>
    </AuthLayout>
  );
}
