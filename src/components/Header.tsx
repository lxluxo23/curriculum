import { LANGS } from '../content';
import { useLang } from '../i18n/useLang';

export function Header() {
  const { t, lang, setLang } = useLang();
  const nav = t.ui.nav;
  // The second label is dropped on phones so the menu fits on one line.
  const items: [string, string, string?][] = [
    ['estos-dias', nav.estosDias],
    ['cosas', nav.cosas, nav.cosasMore],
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
          Luis
        </a>
        <nav className="nav" aria-label={t.ui.navLabel}>
          {items.map(([id, label, more]) => (
            <a key={id} href={`#${id}`}>
              {label}
              {more && <span className="mas">{more}</span>}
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
