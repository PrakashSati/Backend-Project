import { Link } from 'react-router-dom';
import { Youtube, Facebook, Instagram, Linkedin, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import BrandSpotlight from '@/components/marketing/BrandSpotlight';
import { useConfig } from '@/lib/useConfig';

const columns = [
 {
 title: 'Company',
 links: [
 { label: 'About Us', to: '/about' },
 { label: 'Our Network', to: '/network' },
 { label: 'Blog', to: '/blog' },
 { label: 'Careers', to: '/careers' },
 { label: 'Contact', to: '/contact' },
 { label: 'FAQ', to: '/faq' },
 ],
 },
 {
 title: 'Product',
 links: [
 { label: 'Membership Plans', to: '/plans' },
 { label: 'Services', to: '/services' },
 { label: 'Savings Calculator', to: '/savings-calculator' },
 { label: 'Verify a Card', to: '/verify' },
 { label: 'Get Your Card', to: '/plans' },
 ],
 },
 {
 title: 'Legal',
 links: [
 { label: 'Terms of Use', to: '/terms' },
 { label: 'Privacy Policy', to: '/privacy' },
 { label: 'Refund Policy', to: '/refund-policy' },
 { label: 'Cancellation Policy', to: '/cancellation-policy' },
 { label: 'Shipping & Delivery', to: '/shipping-policy' },
 { label: 'Grievance Redressal', to: '/grievance-redressal' },
 { label: 'Disclaimer', to: '/disclaimer' },
 ],
 },
];

export default function Footer() {
 const config = useConfig();
 const socials = [
 { icon: Youtube, href: config.socials?.youtube },
 { icon: Facebook, href: config.socials?.facebook },
 { icon: Instagram, href: config.socials?.instagram },
 { icon: Linkedin, href: config.socials?.linkedin },
 ].filter((s) => s.href);

 return (
 <footer className="px-3 pb-6 pt-12 sm:px-4">
 <div className="mx-auto max-w-7xl rounded-[2rem] border border-border bg-gradient-to-b from-muted/50 to-muted/80 px-6 py-12 sm:px-10">
 <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
 {/* Brand + contact */}
 <div>
 <Logo />
 <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
 India's smart healthcare membership — save up to 50% on doctor visits, tests, medicines and hospital bills for your whole family.
 </p>
 <div className="mt-5 space-y-2 text-sm text-muted-foreground">
 {[...new Set([config.phone?.support, config.phone?.sales].filter(Boolean))].map((ph) => (
 <a key={ph} href={`tel:${String(ph).replace(/\D/g, '')}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4 shrink-0" /> {ph}</a>
 ))}
 {[...new Set(Object.values(config.email || {}).filter(Boolean))].map((em) => (
 <a key={em} href={`mailto:${em}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4 shrink-0" /> {em}</a>
 ))}
 {config.gstin && <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> GSTIN: {config.gstin}</p>}
 {config.cin && <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> CIN: {config.cin}</p>}
 {config.udyam && <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> Udyam: {config.udyam}</p>}
 {config.offices?.corporate && (
 <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span>{config.offices.corporate.lines?.join(', ')}</span></p>
 )}
 </div>
 {socials.length > 0 && (
 <div className="mt-5 flex gap-2">
 {/* Disabled for now — shown but not clickable until the profiles go live. */}
 {socials.map((s, i) => (
 <span key={i} aria-disabled="true" title="Coming soon"
 className="grid h-9 w-9 cursor-not-allowed place-items-center rounded-lg border border-border bg-white/60 text-muted-foreground/40 opacity-60 dark:bg-white/5">
 <s.icon className="h-4 w-4" />
 </span>
 ))}
 </div>
 )}
 </div>

 {columns.map((col) => (
 <div key={col.title}>
 <h4 className="text-sm font-bold text-foreground">{col.title}</h4>
 <ul className="mt-4 space-y-2.5">
 {col.links.map((l) => (
 <li key={l.label}>
 <Link to={l.to} className="text-sm text-muted-foreground transition-colors hover:text-primary">{l.label}</Link>
 </li>
 ))}
 </ul>
 </div>
 ))}
 </div>

 {/* Not-insurance disclaimer — legally required */}
 <div className="mt-12 flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
 <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
 <p>{config.notInsuranceDisclaimer}</p>
 </div>

 {/* Giant brand wordmark — spotlight glow follows the cursor */}
 <BrandSpotlight />

 <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
 <p>© {new Date().getFullYear()} {config.legalEntity}{config.cin ? ` · CIN ${config.cin}` : ''}{config.gstin ? ` · GSTIN ${config.gstin}` : ''}{config.dpiit ? ` · DPIIT Recognised Startup (${config.dpiit})` : ''}</p>
 <p>Made for healthier Indian families · <span className="text-primary">Arogya Bachat</span></p>
 </div>
 </div>
 </footer>
 );
}
