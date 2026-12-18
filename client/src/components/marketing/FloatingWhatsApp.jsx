import { useLocation } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useConfig } from '@/lib/useConfig';

const WaIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.56 4.19 1.62 6.02L4 29l8.13-1.6a12 12 0 0 0 3.9.65h.01C22.68 28.05 28 22.65 28 16.01 28 8.4 22.6 3 16.04 3zm0 21.9c-1.2 0-2.38-.2-3.5-.6l-.25-.1-4.82.95.98-4.7-.16-.24a9.9 9.9 0 0 1-1.52-5.27c0-5.48 4.46-9.94 9.94-9.94 2.66 0 5.15 1.04 7.03 2.92a9.86 9.86 0 0 1 2.9 7.02c0 5.48-4.46 9.96-9.94 9.96zm5.45-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.53.07-.8.37-.27.3-1.05 1.02-1.05 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z" />
  </svg>
);

// Floating contact buttons — Call + WhatsApp, on every customer-facing page
// (hidden in the internal admin panel). Numbers come from config.
export default function FloatingWhatsApp() {
  const { pathname } = useLocation();
  const config = useConfig();
  if (pathname.startsWith('/admin')) return null;

  const waDigits = (config.whatsapp || '').replace(/\D/g, '');
  const waNumber = waDigits ? (waDigits.length === 10 ? `91${waDigits}` : waDigits) : '';
  const waText = encodeURIComponent('Hi Arogya Bachat, I would like to know more about the membership.');

  // Prefer the dedicated support line; fall back to the WhatsApp number.
  const callNumber = (config.phone?.support || config.phone?.sales || config.whatsapp || '').trim();

  if (!waNumber && !callNumber) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
      {/* Call */}
      {callNumber && (
        <a
          href={`tel:${callNumber.replace(/\s+/g, '')}`}
          aria-label="Call us"
          className="group relative grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_30px_-6px_hsl(var(--primary)/0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-6px_hsl(var(--primary)/0.8)]"
        >
          <span className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-primary opacity-20" />
          <Phone className="h-5 w-5" />
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-foreground px-3 py-1.5 text-sm font-semibold text-background opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 sm:block">
            Call us
          </span>
        </a>
      )}

      {/* WhatsApp */}
      {waNumber && (
        <a
          href={`https://wa.me/${waNumber}?text=${waText}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="group relative grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-6px_rgba(37,211,102,0.8)]"
        >
          <span className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366] opacity-20" />
          <WaIcon className="h-6 w-6" />
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-foreground px-3 py-1.5 text-sm font-semibold text-background opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 sm:block">
            Chat on WhatsApp
          </span>
        </a>
      )}
    </div>
  );
}
