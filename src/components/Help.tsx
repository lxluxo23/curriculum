import { useLang } from '../i18n/useLang';

/** "En qué puedo ayudar": what those projects add up to, in plain words. */
export function Help() {
  const { t } = useLang();
  const h = t.help;
  return (
    <section className="help" id="ayuda" aria-labelledby="help-h">
      <div className="wrap">
        <div className="head">
          <h2 id="help-h">{h.title}</h2>
          <p className="lede">{h.lede}</p>
        </div>
        <ul>
          {h.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
