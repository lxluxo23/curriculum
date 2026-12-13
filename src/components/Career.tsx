import { useLang } from '../i18n/useLang';

/** "Trayectoria": a clean CV sheet on the desk. */
export function Career() {
  const { t } = useLang();
  const c = t.cv;
  return (
    <section className="block" id="trayectoria" aria-labelledby="cv-h">
      <div className="wrap">
        <div className="head">
          <h2 id="cv-h">{c.title}</h2>
          <p>{c.lede}</p>
        </div>
        <div className="cv-sheet">
          <div className="main-col">
          <ol className="timeline">
            {c.jobs.map((j) => (
              <li key={j.company + j.period} className={j.current ? 'current' : undefined}>
                <span className="yr">{j.period}</span>
                <div>
                  <h3>{j.company}</h3>
                  <div className="role">
                    {j.role}
                    {j.client && <span className="client"> · {j.client}</span>}
                  </div>
                  <div className="what">{j.work}</div>
                </div>
              </li>
            ))}
          </ol>
            <h3 className="edu-h">{c.eduTitle}</h3>
            <ul className="edu">
              {c.education.map((e) => (
                <li key={e.title}>
                  {e.title}
                  <small>{e.place}</small>
                </li>
              ))}
            </ul>
          </div>
          <div className="side-col">
            <h3>{c.toolsTitle}</h3>
            {c.tools.map((g) => (
              <div key={g.name} className={g.highlight ? 'tool-group hi' : 'tool-group'}>
                <h4>{g.name}</h4>
                <ul className="tools">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => window.print()} aria-describedby="cv-hint">
              {c.cvButton}
            </button>
            <p className="cv-hint" id="cv-hint">
              {c.cvHint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
