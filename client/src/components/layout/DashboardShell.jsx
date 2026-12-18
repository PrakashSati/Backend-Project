import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, ExternalLink } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/Toggles';
import { useAuth } from '@/lib/auth.jsx';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ScrollToTop } from './PublicLayout';

// Shared sidebar dashboard shell for the member area and the admin panel.
export default function DashboardShell({ nav, label = 'Member Area' }) {
  const { member, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const close = () => setOpen(false);

  // Always close the mobile drawer when the route changes.
  useEffect(() => { setOpen(false); }, [location.pathname]);

  // Close on Escape, and when the tab is backgrounded / minimised — so the
  // drawer is never left stuck half-open when the user returns to the tab.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onVis = () => { if (document.hidden) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Lock background scroll while the drawer is open on mobile.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const SideContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo />
        <button
          onClick={close}
          aria-label="Close menu"
          className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-6 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={close}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )
            }
          >
            <item.icon className="h-4.5 w-4.5" /> {item.label}
            {item.badge ? <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">{item.badge}</span> : null}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <NavLink to="/" onClick={close} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
          <ExternalLink className="h-4 w-4" /> View website
        </NavLink>
        <button onClick={() => { close(); logout(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-danger/10 hover:text-danger">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <ScrollToTop />
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-card lg:block">{SideContent}</aside>

      {/* Mobile drawer — CSS-transition based so it always reflects `open`
          instantly (an animation engine can stall and leave it stuck open). */}
      <div
        onClick={close}
        aria-hidden
        className={cn(
          'fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transition-transform duration-200 ease-out lg:hidden',
          open ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        )}
      >
        {SideContent}
      </aside>

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur sm:px-6">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu className="h-6 w-6" /></button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden h-6 w-px bg-border sm:block" />
            <div className="text-right">
              <p className="text-sm font-semibold leading-tight text-foreground">{member?.name}</p>
              <p className="text-xs capitalize text-muted-foreground">{member?.role}</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{initials(member?.name)}</span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
