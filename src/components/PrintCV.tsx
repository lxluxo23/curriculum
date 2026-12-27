import { LINKS } from '../content';
import { useLang } from '../i18n/useLang';

/** Clean CV that only exists on paper (see @media print in styles.css). */
export function PrintCV() {
  const { t } = useLang();
  const c = t.cv;
  // The airline agents are already told under the current job.
  const projects = t.made.projects.filter((p) => p.id !== 'agentes');
  return (
    <div className="print-cv">
      <header>
        <h1>Luis</h1>
        <p className="p-sub">{c.jobs[0].role}</p>
        <p className="p-contact">
          <a href={`https://${LINKS.site}`}>{LINKS.site}</a> · <a href={LINKS.github}>{LINKS.githubLabel}</a> ·{' '}
          <a href={LINKS.linkedin}>{LINKS.linkedinLabel}</a>
        </p>
      </header>

      <section>
        <h2>{t.print.profileTitle}</h2>
        <p>{t.print.profile}</p>
      </section>

      <section>
        <h2>{t.print.expTitle}</h2>
        {c.jobs.map((j) => (
          <div key={j.company + j.period} className="p-job">
            <div className="p-row">
              <div>
                <strong>
                  {j.company}
                  {j.client ? ` (${j.client})` : ''}
                </strong>
                <em>, {j.role}</em>
              </div>
              <span>{j.period}</span>
            </div>
            {j.current ? (
              <ul>
                {t.print.currentJob.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            ) : (
              <p>{j.work}</p>
            )}
          </div>
        ))}
      </section>

      <section>
        <h2>{t.print.projectsTitle}</h2>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>
              <strong>{p.title}</strong> ({p.where}). {p.printText ?? p.text} <em>{p.tech}</em>
              {p.points && (
                <ul>
                  {p.points.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{t.print.toolsTitle}</h2>
        {c.tools.map((g) => (
          <p key={g.name} className="p-tools">
            <strong>{g.name}:</strong> {g.items.join(', ')}
          </p>
        ))}
      </section>

      <section>
        <h2>{t.print.eduTitle}</h2>
        {c.education.map((e) => (
          <p key={e.title}>
            <strong>{e.href ? <a href={e.href}>{e.title}</a> : e.title}</strong>. {e.place}
          </p>
        ))}
      </section>
    </div>
  );
}
