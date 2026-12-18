import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { STRINGS } from './strings';

const KEY = 'as-lang';
const I18nContext = createContext(null);

// English is the source of truth; Hindi mirrors it. Strings live in ./strings/*
// (one module per page/namespace) and are merged into STRINGS.
export { STRINGS };

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => (typeof window !== 'undefined' && localStorage.getItem(KEY)) || 'en');
  useEffect(() => { localStorage.setItem(KEY, lang); document.documentElement.setAttribute('lang', lang); }, [lang]);

  // Returns whatever sits at the dotted path — string OR array — falling back
  // to English, then to the raw path so a missing key is never fatal.
  const t = useCallback((path) => {
    const get = (obj) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
    const val = get(STRINGS[lang]);
    return val !== undefined ? val : (get(STRINGS.en) ?? path);
  }, [lang]);

  const toggle = useCallback(() => setLang((l) => (l === 'en' ? 'hi' : 'en')), []);

  return <I18nContext.Provider value={{ lang, setLang, toggle, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
