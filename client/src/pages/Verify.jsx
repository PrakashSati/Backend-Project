import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, XCircle, Clock, Search, ArrowRight, RotateCcw, AlertTriangle, User, Users, CreditCard, CalendarCheck } from 'lucide-react';
import { Section, Reveal, Card, Spinner } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { MembershipCardVisual } from '@/components/marketing/MembershipCardVisual';
import { apiGet } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useI18n } from '@/lib/i18n.jsx';

const STATUS = {
  active: {
    icon: CheckCircle2,
    label: 'verify.status.active.label',
    note: 'verify.status.active.note',
    ring: 'ring-success/25',
    band: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  pending: {
    icon: Clock,
    label: 'verify.status.pending.label',
    note: 'verify.status.pending.note',
    ring: 'ring-amber-300/40',
    band: 'bg-warning/12 text-amber-700',
    dot: 'bg-warning',
  },
  expired: {
    icon: Clock,
    label: 'verify.status.expired.label',
    note: 'verify.status.expired.note',
    ring: 'ring-amber-300/40',
    band: 'bg-warning/12 text-amber-700',
    dot: 'bg-warning',
  },
  suspended: {
    icon: XCircle,
    label: 'verify.status.suspended.label',
    note: 'verify.status.suspended.note',
    ring: 'ring-danger/25',
    band: 'bg-danger/10 text-danger',
    dot: 'bg-danger',
  },
  cancelled: {
    icon: XCircle,
    label: 'verify.status.cancelled.label',
    note: 'verify.status.cancelled.note',
    ring: 'ring-danger/25',
    band: 'bg-danger/10 text-danger',
    dot: 'bg-danger',
  },
};

// Accept a raw token or a pasted verify URL like ".../verify/<token>".
function extractToken(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  const match = raw.match(/verify\/([^/?#\s]+)/i);
  if (match) return match[1];
  return raw.replace(/[/?#\s]+$/g, '');
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <span className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="h-4 w-4" /> {label}</span>
      <span className="text-right text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}

function Landing() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const token = extractToken(value);
    if (token) navigate(`/verify/${encodeURIComponent(token)}`);
  };

  return (
    <Section className="pt-28 sm:pt-32">
      <div className="mx-auto max-w-xl text-center">
        <Reveal>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-8 w-8" />
          </span>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{t('verify.heroTitle')}</h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
            {t('verify.heroSub')}
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <form onSubmit={submit} className="mx-auto mt-8 max-w-md">
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-card focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={t('verify.inputPlaceholder')}
                aria-label={t('verify.inputAria')}
                className="focus-shell-field h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Button type="submit" size="lg" className="mt-4 w-full" disabled={!extractToken(value)}>
              {t('verify.verifyBtn')} <ArrowRight className="h-4.5 w-4.5" />
            </Button>
          </form>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('verify.privacyNote')}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}

function Result({ token }) {
  const { t } = useI18n();
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    let alive = true;
    setState({ loading: true, error: null, data: null });
    apiGet(`/cards/verify/${encodeURIComponent(token)}`)
      .then((data) => { if (alive) setState({ loading: false, error: null, data }); })
      .catch((err) => {
        if (!alive) return;
        const status = err?.response?.status;
        setState({ loading: false, error: status === 404 ? 'not-found' : 'error', data: null });
      });
    return () => { alive = false; };
  }, [token]);

  if (state.loading) {
    return (
      <Section className="pt-28 sm:pt-32">
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-border bg-card p-12 text-center shadow-card">
          <Spinner className="h-8 w-8" />
          <p className="mt-4 text-sm font-medium text-muted-foreground">{t('verify.verifying')}</p>
        </div>
      </Section>
    );
  }

  if (state.error) {
    const notFound = state.error === 'not-found';
    return (
      <Section className="pt-28 sm:pt-32">
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-border bg-card p-10 text-center shadow-card ring-1 ring-danger/20">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-danger/10 text-danger">
            {notFound ? <XCircle className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-foreground">
            {notFound ? t('verify.notFoundTitle') : t('verify.errorTitle')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {notFound
              ? t('verify.notFoundBody')
              : t('verify.errorBody')}
          </p>
          <Button to="/verify" variant="outline" className="mt-6"><RotateCcw className="h-4 w-4" /> {t('verify.verifyAnotherCard')}</Button>
        </div>
      </Section>
    );
  }

  const d = state.data;
  const cfg = STATUS[d.status] || STATUS.suspended;
  const Icon = cfg.icon;

  return (
    <Section className="pt-28 sm:pt-32">
      <div className="mx-auto max-w-lg">
        <Reveal>
          <Card className={`overflow-hidden p-0 ring-1 ${cfg.ring}`}>
            {/* Status band */}
            <div className={`flex items-center gap-3 px-6 py-5 ${cfg.band}`}>
              <Icon className="h-8 w-8 shrink-0" />
              <div>
                <p className="font-display text-lg font-bold leading-tight">{t(cfg.label)}</p>
                <p className="text-sm opacity-90">{t(cfg.note)}</p>
              </div>
            </div>

            {/* Card visual */}
            <div className="p-6">
              <MembershipCardVisual
                holderName={d.holderName}
                planName={d.planName}
                cardId={d.cardId}
                validThru={d.validThru}
                coveredCount={d.coveredCount}
                status={d.status}
                qr={d.qr}
              />

              <div className="mt-6">
                <DetailRow icon={User} label={t('verify.member')} value={d.holderName} />
                <DetailRow icon={ShieldCheck} label={t('verify.plan')} value={d.planName} />
                <DetailRow icon={Users} label={t('verify.membersCovered')} value={d.coveredCount} />
                <DetailRow icon={CalendarCheck} label={t('verify.validThru')} value={formatDate(d.validThru)} />
                <DetailRow icon={CreditCard} label={t('verify.cardNo')} value={<span className="font-mono">{d.cardId}</span>} />
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} /> {t('verify.verified')} {formatDate(new Date())}
                </p>
                <Button to="/verify" variant="ghost" size="sm"><RotateCcw className="h-4 w-4" /> {t('verify.verifyAnother')}</Button>
              </div>
            </div>
          </Card>
        </Reveal>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          {t('verify.notInsurance')}
        </p>
      </div>
    </Section>
  );
}

export default function Verify() {
  const { token } = useParams();
  return token ? <Result token={token} /> : <Landing />;
}
