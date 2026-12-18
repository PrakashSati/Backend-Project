import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { User, Mail, Phone, ArrowRight } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/form';
import SocialButtons from '@/components/auth/SocialButtons';
import { apiPost, apiError } from '@/lib/api';

export default function Register() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '';
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.mobile && !/^[6-9]\d{9}$/.test(form.mobile)) e.mobile = 'Enter a valid 10-digit mobile';
    if (form.password.length < 8) e.password = 'At least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await apiPost('/auth/register', form);
      toast.success('Account created — check your email for the verification code');
      navigate(`/verify-otp?memberId=${res.data.memberId}${next ? `&next=${encodeURIComponent(next)}` : ''}`, {
        state: { devCode: res.data.devCode, email: form.email },
      });
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join thousands of families saving on everyday healthcare.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" required error={errors.name}>
          <Input icon={User} placeholder="Rahul Verma" value={form.name} onChange={set('name')} autoComplete="name" />
        </Field>
        <Field label="Email" required error={errors.email} hint="We'll send a verification code here">
          <Input icon={Mail} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
        </Field>
        <Field label="Mobile number" error={errors.mobile} hint="Optional — used on your membership card & for support">
          <Input icon={Phone} inputMode="numeric" maxLength={10} placeholder="9876543210" value={form.mobile} onChange={set('mobile')} autoComplete="tel" />
        </Field>
        <Field label="Password" required error={errors.password}>
          <PasswordInput placeholder="At least 8 characters" value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Create account <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <SocialButtons next={next} label="or sign up with" />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already a member?{' '}
        <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.
      </p>
    </AuthLayout>
  );
}
