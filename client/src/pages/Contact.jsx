import { useState } from 'react';
import { toast } from 'sonner';
import { Phone, Mail, MapPin, MessageCircle, Send, Clock, ShieldCheck } from 'lucide-react';
import { Section, Reveal, Eyebrow, Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea, Select } from '@/components/ui/form';
import { apiPost, apiError } from '@/lib/api';
import { useConfig } from '@/lib/useConfig';
import { useI18n } from '@/lib/i18n.jsx';

const SUBJECTS = [
  'General enquiry',
  'Membership plans',
  'Partner network',
  'Become a partner',
  'Billing & payments',
  'Careers',
  'Other',
];

const EMPTY = { name: '', mobile: '', email: '', city: '', subject: SUBJECTS[0], message: '', website: '' };

const digits = (s) => String(s || '').replace(/\D/g, '');

export default function Contact() {
  const config = useConfig();
  const { t } = useI18n();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = t('contact.errName');
    const mob = digits(form.mobile);
    if (!mob) next.mobile = t('contact.errMobileRequired');
    else if (mob.length !== 10) next.mobile = t('contact.errMobileInvalid');
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t('contact.errEmail');
    if (!form.message.trim()) next.message = t('contact.errMessage');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    // Honeypot: a filled hidden field means a bot — silently succeed.
    if (form.website) { setForm(EMPTY); return; }
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await apiPost('/enquiries', {
        name: form.name.trim(),
        mobile: digits(form.mobile),
        email: form.email.trim() || undefined,
        city: form.city.trim() || undefined,
        subject: form.subject,
        message: form.message.trim(),
      });
      toast.success(res?.message || t('contact.toastSuccess'));
      setForm(EMPTY);
      setErrors({});
    } catch (err) {
      toast.error(apiError(err, t('contact.toastError')));
    } finally {
      setLoading(false);
    }
  };

  const offices = [config.offices?.corporate, config.offices?.regional].filter(Boolean);
  const waRaw = digits(config.whatsapp);
  const waNumber = waRaw ? (waRaw.length === 10 ? `91${waRaw}` : waRaw) : '';
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(t('contact.waMessage'))}`;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-12 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('contact.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('contact.heroA')}<span className="text-gradient">{t('contact.heroHi')}</span>{t('contact.heroB')}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t('contact.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      <Section className="pt-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* Contact info */}
          <div className="space-y-5">
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-foreground">{t('contact.talkToUs')}</h2>
              <div className="mt-4 space-y-4 text-sm">
                {config.phone?.support && (
                  <a href={`tel:${digits(config.phone.support)}`} className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-primary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Phone className="h-4.5 w-4.5" /></span>
                    <span><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">{t('contact.support')}</span><span className="font-semibold text-foreground">{config.phone.support}</span></span>
                  </a>
                )}
                {config.phone?.sales && (
                  <a href={`tel:${digits(config.phone.sales)}`} className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-primary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Phone className="h-4.5 w-4.5" /></span>
                    <span><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">{t('contact.sales')}</span><span className="font-semibold text-foreground">{config.phone.sales}</span></span>
                  </a>
                )}
                {config.email?.support && (
                  <a href={`mailto:${config.email.support}`} className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-primary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Mail className="h-4.5 w-4.5" /></span>
                    <span><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">{t('contact.email')}</span><span className="font-semibold text-foreground">{config.email.support}</span></span>
                  </a>
                )}
              </div>

              {waNumber && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:brightness-105 hover:shadow-lift active:scale-[.98]"
                >
                  <MessageCircle className="h-4.5 w-4.5" /> {t('contact.whatsapp')}
                </a>
              )}

              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> {t('contact.hours')}
              </p>
            </Card>

            {offices.map((o) => (
              <Card key={o.label} className="p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><MapPin className="h-4.5 w-4.5" /></span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{o.label}</h3>
                    <address className="mt-1 not-italic text-sm leading-relaxed text-muted-foreground">
                      {o.lines?.map((line, i) => <span key={i} className="block">{line}</span>)}
                    </address>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Enquiry form */}
          <Card className="p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-foreground">{t('contact.formTitle')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('contact.formSub')}</p>

            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              {/* Honeypot — hidden from users, catches bots */}
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={set('website')}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('contact.fullName')} required error={errors.name}>
                  <Input value={form.name} onChange={set('name')} placeholder={t('contact.namePlaceholder')} autoComplete="name" />
                </Field>
                <Field label={t('contact.mobile')} required error={errors.mobile}>
                  <Input value={form.mobile} onChange={set('mobile')} inputMode="numeric" maxLength={14} placeholder={t('contact.mobilePlaceholder')} autoComplete="tel" />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('contact.email')} hint={t('contact.optional')} error={errors.email}>
                  <Input type="email" value={form.email} onChange={set('email')} placeholder={t('contact.emailPlaceholder')} autoComplete="email" />
                </Field>
                <Field label={t('contact.city')} hint={t('contact.optional')}>
                  <Input value={form.city} onChange={set('city')} placeholder={t('contact.cityPlaceholder')} autoComplete="address-level2" />
                </Field>
              </div>

              <Field label={t('contact.subject')}>
                <Select value={form.subject} onChange={set('subject')}>
                  {SUBJECTS.map((s, i) => <option key={s} value={s}>{t('contact.subjects')[i]}</option>)}
                </Select>
              </Field>

              <Field label={t('contact.message')} required error={errors.message}>
                <Textarea value={form.message} onChange={set('message')} placeholder={t('contact.messagePlaceholder')} rows={5} />
              </Field>

              <Button type="submit" size="lg" loading={loading} className="w-full">
                {!loading && <Send className="h-4.5 w-4.5" />} {t('contact.sendMessage')}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" /> {t('contact.privacyNote')}
              </p>
            </form>
          </Card>
        </div>
      </Section>
    </>
  );
}
