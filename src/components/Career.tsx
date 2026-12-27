import { useLang } from '../i18n/useLang';

/** "Trayectoria": a clean CV sheet on the desk. */
export function Career() {
  const { t } = useLang();
  const c = t.cv;
  return (
    <section className="cv" id="trayectoria" aria-labelledby="cv-h">
      <div className="wrap">
        <div className="head">
          <h2 id="cv-h">{c.title}</h2>
          <p className="lede">{c.lede}</p>
        </div>
        <div className="cv-page">
          <div>
            {c.jobs.map((j) => (
              <article key={j.company + j.period} className={j.current ? 'job cur' : 'job'}>
                <span className="yr">{j.period}</span>
                <div>
                  <h3>{j.company}</h3>
                  <p className="r">{j.role}</p>
                  {j.current ? (
                    <p className="w">
                      <span className="cap">{j.client}</span>. {c.detail} <a href="#estos-dias">{t.now.title}</a>.
                    </p>
                  ) : (
                    <p className="w">{j.work}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div>
            <h3 className="t">{c.toolsTitle}</h3>
            <dl className="tools">
              {c.tools.map((g) => (
                <div key={g.name} className={g.highlight ? 'ia' : undefined}>
                  <dt>{g.name}</dt>
                  <dd>{g.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="edu">
            <h3 className="t">{c.eduTitle}</h3>
            {c.education.map((e) => (
              <p key={e.title}>
                {e.href ? (
                  <a href={e.href} target="_blank" rel="noopener">
                    {e.title}
                  </a>
                ) : (
                  e.title
                )}
                <span>{e.place}</span>
              </p>
            ))}
          </div>
          <div className="dl">
            <button type="button" className="btn" onClick={() => window.print()} aria-describedby="cv-hint">
              {c.cvButton}
            </button>
            <p id="cv-hint">{c.cvHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
