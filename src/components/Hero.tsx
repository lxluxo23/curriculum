import { useLang } from '../i18n/useLang';
import { Terminal } from './Terminal';

export function Hero() {
  const { t } = useLang();
  const h = t.hero;
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-h">
      <div className="wrap">
        <div className="intro">
          <h1 id="hero-h">
            {h.hi}
            <span className="hand">{h.sub}</span>
          </h1>
          <p className="lede">{h.lede}</p>
          <span className="tag">{h.tag}</span>
        </div>
        <Terminal />
      </div>
    </section>
  );
}
