import { useLang } from '../i18n/useLang';
import { Rich } from './Rich';

/** "Estos días": a taped sticky note plus the current to-do list. */
export function Now() {
  const { t } = useLang();
  const n = t.now;
  return (
    <section className="now" id="estos-dias" aria-labelledby="now-h">
      <div className="wrap">
        <aside className="sticky">
          {n.sticky}
          <small>{n.updated}</small>
        </aside>
        <div>
          <h2 id="now-h">{n.title}</h2>
          <p className="where">
            <Rich text={n.where} />
          </p>
          <ul>
            {n.items.map((item) => (
              <li key={item}>
                <Rich text={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
