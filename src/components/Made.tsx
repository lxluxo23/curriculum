import { useLang } from '../i18n/useLang';

function Can() {
  return (
    <div className="can" aria-hidden="true">
      <div className="body" />
      <div className="top" />
      <div className="bot" />
      <svg viewBox="0 0 42 46" focusable="false">
        <path
          d="M5 44 L9 4 M17 44 L21 2 M29 44 L33 4"
          stroke="#7F95F2"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div className="lbl">0.473 L</div>
    </div>
  );
}

/** "Cosas que he hecho": ruled index cards, slightly crooked on the desk. */
export function Made() {
  const { t } = useLang();
  const m = t.made;
  return (
    <section className="block" id="cosas" aria-labelledby="made-h">
      <div className="wrap">
        <div className="head">
          <h2 id="made-h">{m.title}</h2>
          <p>{m.lede}</p>
        </div>
        <div className="cards">
          {m.projects.map((p) => (
            <article key={p.id} className={p.can ? 'card has-can' : 'card'}>
              <span className="where">{p.where}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <div className="uses">
                <b>{m.uses}</b> {p.tech}
                {p.link && (
                  <>
                    {' · '}
                    <a href={p.link.href} target="_blank" rel="noopener">
                      {p.link.label}
                    </a>
                  </>
                )}
              </div>
              {p.can && <Can />}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
