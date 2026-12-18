import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { ThemeToggle, LangToggle } from '@/components/ui/Toggles';
import { Morph } from '@/components/ui/Morph';
import { useAuth } from '@/lib/auth.jsx';
import { useI18n } from '@/lib/i18n.jsx';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { getServices } from '@/data/services';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { scrollY } = useScroll();
  const { isAuthed, isAdmin, member, logout } = useAuth();
  const { t, lang } = useI18n();
  const location = useLocation();
  const services = getServices(lang);

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8));
  useEffect(() => { setMobileOpen(false); setServicesOpen(false); }, [location.pathname]);

  const NAV = [
    { label: t('nav.plans'), to: '/plans' },
    { label: t('nav.network'), to: '/network' },
    { label: t('nav.about'), to: '/about' },
    { label: t('nav.blog'), to: '/blog' },
    { label: t('nav.contact'), to: '/contact' },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="px-3 pt-3 sm:px-4">
        <nav className={cn('mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border pl-5 pr-3 transition-all duration-300', scrolled ? 'border-border bg-background/80 shadow-lg backdrop-blur-lg' : 'border-border/70 bg-background/60 shadow-md backdrop-blur-md')}>
          <Logo />

          <div className="hidden items-center gap-0.5 lg:flex">
            {/* Home — first, right after the logo */}
            <NavLink to="/" end
              className={({ isActive }) => cn('group relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors hover:text-primary', isActive ? 'text-primary' : 'text-foreground/80')}>
              {({ isActive }) => (<>
                <Morph>{t('nav.home')}</Morph>
                <span className={cn('absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary transition-transform duration-300', isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100')} />
              </>)}
            </NavLink>

            {/* Services dropdown */}
            <div className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
              <button className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-primary">
                <Morph>{t('nav.services')}</Morph> <ChevronDown className={cn('h-4 w-4 transition-transform', servicesOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {servicesOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }}
                    className="absolute left-1/2 top-full w-[560px] -translate-x-1/2 pt-3">
                    <div className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-card p-3 shadow-lift">
                      {services.slice(0, 8).map((s) => (
                        <NavLink key={s.slug} to={`/services/${s.slug}`} className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted">
                          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><s.icon className="h-4.5 w-4.5" /></span>
                          <span>
                            <span className="block text-sm font-semibold text-foreground">{s.title}</span>
                            <span className="block text-xs text-muted-foreground line-clamp-1">{s.short}</span>
                          </span>
                        </NavLink>
                      ))}
                      <NavLink to="/services" className="col-span-2 mt-1 rounded-xl bg-muted/60 px-3 py-2.5 text-center text-sm font-semibold text-primary hover:bg-muted">{t('nav.viewAll')} →</NavLink>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => cn('group relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors hover:text-primary', isActive ? 'text-primary' : 'text-foreground/80')}>
                {({ isActive }) => (<>
                  <Morph>{item.label}</Morph>
                  <span className={cn('absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary transition-transform duration-300', isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100')} />
                </>)}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <LangToggle />
            <ThemeToggle />
            <span className="mx-1 h-6 w-px bg-border" />
            {isAuthed ? (
              <>
                <Button to={isAdmin ? '/admin' : '/account'} variant="ghost" size="sm">
                  {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                  {isAdmin ? t('nav.admin') : t('nav.dashboard')}
                </Button>
                <div className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{initials(member.name)}</span>
                  <button onClick={logout} className="text-muted-foreground hover:text-danger" title="Sign out"><LogOut className="h-4 w-4" /></button>
                </div>
              </>
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm"><Morph>{t('nav.login')}</Morph></Button>
                <Button to="/plans" variant="primary" size="sm"><Morph>{t('nav.getCard')}</Morph></Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <LangToggle compact />
            <ThemeToggle />
            <button onClick={() => setMobileOpen((o) => !o)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted">
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile drawer — floating panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="px-3 pt-2 sm:px-4 lg:hidden">
            <div className="mx-auto max-w-6xl space-y-1 rounded-2xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur-lg">
              <NavLink to="/" end className="block rounded-lg px-3 py-2.5 text-sm font-semibold">{t('nav.home')}</NavLink>
              <NavLink to="/services" className="block rounded-lg px-3 py-2.5 text-sm font-semibold">{t('nav.services')}</NavLink>
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className="block rounded-lg px-3 py-2.5 text-sm font-semibold">{item.label}</NavLink>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-3">
                {isAuthed ? (
                  <>
                    <Button to={isAdmin ? '/admin' : '/account'} variant="outline" size="sm">{isAdmin ? t('nav.admin') : t('nav.dashboard')}</Button>
                    <Button onClick={logout} variant="ghost" size="sm">{t('nav.login') === 'Log in' ? 'Sign out' : 'साइन आउट'}</Button>
                  </>
                ) : (
                  <>
                    <Button to="/login" variant="outline" size="sm">{t('nav.login')}</Button>
                    <Button to="/plans" variant="primary" size="sm">{t('nav.getCard')}</Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
