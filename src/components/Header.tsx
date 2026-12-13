import { LANGS } from '../content';
import { useLang } from '../i18n/useLang';

export function Header() {
  const { t, lang, setLang } = useLang();
  const nav = t.ui.nav;
  const items: [string, string][] = [
    ['estos-dias', nav.estosDias],
    ['cosas', nav.cosas],
    ['fuera', nav.fuera],
    ['trayectoria', nav.trayectoria],
  ];
  return (
    <header className="top">
      <a className="skip" href="#contenido">
        {t.ui.skip}
      </a>
      <div className="wrap">
        <a className="mark" href="#inicio">
          Luis <small>lcespedes.dev</small>
        </a>
        <nav className="sections" aria-label={t.ui.navLabel}>
          {items.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="lang" role="group" aria-label={t.ui.langLabel}>
          {LANGS.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
