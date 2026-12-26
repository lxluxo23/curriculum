import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { content, LANGS, type Lang } from '../content';
import { LanguageContext } from './context';

const STORAGE_KEY = 'lc-lang';

const isLang = (v: string | null | undefined): v is Lang => (LANGS as string[]).includes(v ?? '');

/** ?lang= in the URL, then the saved choice, then the browser's language. */
function initialLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLang(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* localStorage no disponible */
  }
  return navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find(isLang) ?? 'es';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', l);
    window.history.replaceState(window.history.state, '', url);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignorar */
    }
  }, []);

  useEffect(() => {
    const t = content[lang];
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang]);

  const value = useMemo(() => ({ lang, t: content[lang], setLang }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
