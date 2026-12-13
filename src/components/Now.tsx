import { useLang } from '../i18n/useLang';
import { Rich } from './Rich';

/** "Estos días": a taped sticky note plus the current to-do list. */
export function Now() {
  const { t } = useLang();
  const n = t.now;
  return (
    <section className="block now" id="estos-dias" aria-labelledby="now-h">
      <div className="wrap">
        <aside className="sticky">
          <span className="date">{n.updated}</span>
          {n.sticky}
        </aside>
        <p className="side-note">
          <Rich text={n.side} />
        </p>
        <div className="now-body">
          <h2 id="now-h">{n.title}</h2>
          <p className="where">
            <Rich text={n.where} />
          </p>
          <ul className="now-list">
            {n.items.map((item, i) => (
              <li key={i} className="doing">
                <Rich text={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
