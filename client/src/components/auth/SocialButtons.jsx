// Google sign-in — a single prominent button. Clicking hands off to the
// server's OAuth flow, which uses the browser's signed-in Google profile.

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path fill="#EA4335" d="M12 5.04c1.62 0 3.06.56 4.2 1.66l3.12-3.12C17.4 1.8 14.9.75 12 .75 7.55.75 3.7 3.32 1.85 7.04l3.66 2.84C6.4 7.1 8.97 5.04 12 5.04z" />
    <path fill="#4285F4" d="M23.25 12.27c0-.9-.08-1.55-.25-2.23H12v4.26h6.44c-.13 1.08-.83 2.7-2.39 3.79l3.57 2.77c2.14-1.97 3.63-4.88 3.63-8.59z" />
    <path fill="#FBBC05" d="M5.5 14.12A6.9 6.9 0 0 1 5.13 12c0-.74.13-1.45.36-2.12L1.85 7.04A11.23 11.23 0 0 0 .75 12c0 1.81.43 3.52 1.1 4.96l3.65-2.84z" />
    <path fill="#34A853" d="M12 23.25c3.04 0 5.59-1 7.45-2.72l-3.57-2.77c-.95.66-2.23 1.12-3.88 1.12-3.03 0-5.6-2.05-6.5-4.83l-3.65 2.84c1.85 3.72 5.7 6.36 10.15 6.36z" />
  </svg>
);

export default function SocialButtons({ next = '', label = 'or continue with' }) {
  const go = () => {
    window.location.href = `/api/v1/auth/oauth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`;
  };

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        onClick={go}
        aria-label="Continue with Google"
        className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-white/70 text-sm font-semibold text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_10px_28px_-10px_hsl(var(--primary)/0.5)] active:translate-y-0 dark:bg-white/[0.06]"
      >
        <GoogleIcon /> Continue with Google
      </button>
    </div>
  );
}
