import { useLang } from '../i18n/useLang';
import { Terminal } from './Terminal';

export function Hero() {
  const { t } = useLang();
  const h = t.hero;
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-h">
      <div className="wrap">
        <div>
          <h1 id="hero-h">
            {h.hi[0]}
            <br /> {h.hi[1]}
          </h1>
          <p className="sub">
            {h.sub.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </p>
          <p className="lede">{h.lede}</p>
          <p className="tag">{h.tag}</p>
        </div>
        <Terminal />
      </div>
    </section>
  );
}
