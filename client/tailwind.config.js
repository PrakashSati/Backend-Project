/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))', dark: 'hsl(var(--primary-dark))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        gold: { DEFAULT: 'hsl(var(--gold))', foreground: 'hsl(var(--gold-foreground))' },
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        danger: 'hsl(var(--danger))',
      },
      spacing: { 4.5: '1.125rem', 5.5: '1.375rem', 13: '3.25rem', 18: '4.5rem' },
      borderRadius: { xl: '0.9rem', '2xl': '1.25rem', '3xl': '1.75rem' },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['Sora', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        // giant footer wordmark keeps its original Poppins look
        wordmark: ['Poppins', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px -2px hsl(216 45% 22% / 0.08), 0 6px 24px -8px hsl(216 45% 22% / 0.10)',
        lift: '0 12px 40px -12px hsl(214 60% 30% / 0.28)',
        glow: '0 0 60px -12px hsl(var(--primary) / 0.45)',
        card: '0 1px 2px hsl(216 34% 22% / 0.04), 0 8px 30px -12px hsl(216 34% 22% / 0.12)',
      },
      backgroundImage: {
        'grid-faint':
          'radial-gradient(hsl(var(--border)) 1px, transparent 1px)',
        'hero-glow':
          'radial-gradient(48% 50% at 28% 0%, hsl(var(--primary) / 0.16), transparent 70%), radial-gradient(48% 50% at 74% 6%, hsl(var(--accent) / 0.14), transparent 70%)',
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        // Premium hero: drifting aurora blobs + a moving sheen on gradient text.
        aurora: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '33%': { transform: 'translate3d(6%,-5%,0) scale(1.18)' },
          '66%': { transform: 'translate3d(-5%,4%,0) scale(0.9)' },
        },
        shine: { '0%': { backgroundPosition: '0% center' }, '100%': { backgroundPosition: '-200% center' } },
      },
      animation: {
        marquee: 'marquee 34s linear infinite',
        'marquee-slow': 'marquee 48s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        aurora: 'aurora 16s ease-in-out infinite',
        'aurora-slow': 'aurora 24s ease-in-out infinite',
        shine: 'shine 4s linear infinite',
      },
    },
  },
  plugins: [],
};
