import type { Project } from '../content';
import { useLang } from '../i18n/useLang';

const TRIO = ['ultra-violet', 'ultra-fiesta-mango', 'original-green'];

/** "Trabajo, con Rust, Tauri y Vue" */
function Tech({ project }: { project: Project }) {
  const { t } = useLang();
  const { uses, and } = t.made;
  const list = project.tech.replace(/, ([^,]+)$/, ` ${and} $1`);
  return (
    <p className="tech">
      {project.where}, {uses} {list}
    </p>
  );
}

function Points({ project }: { project: Project }) {
  if (!project.points) return null;
  return (
    <ul className="points">
      {project.points.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}

function Item({ project }: { project: Project }) {
  return (
    <article className="item">
      <h3>{project.title}</h3>
      <p className="tx">{project.text}</p>
      <Points project={project} />
      <Tech project={project} />
    </article>
  );
}

/** "Cosas que he hecho": one featured sheet, the rest as plain text. */
export function Made() {
  const { t } = useLang();
  const m = t.made;
  // The airline agents are told in "Estos días", so they are not repeated here.
  const pick = (...ids: string[]) => m.projects.filter((p) => ids.includes(p.id));
  const [featured] = pick('monster');
  return (
    <section className="made" id="cosas" aria-labelledby="made-h">
      <div className="wrap">
        <div className="head">
          <h2 id="made-h">{m.title}</h2>
          <p className="lede">{m.lede}</p>
        </div>
        <div className="grid">
          <article className="feat">
            <div>
              <h3>{featured.title}</h3>
              <p className="tx">{featured.text}</p>
              <Points project={featured} />
              <Tech project={featured} />
              {featured.link && (
                <a className="btn" href={featured.link.href} target="_blank" rel="noopener">
                  {featured.link.label}
                </a>
              )}
            </div>
            <div className="trio" aria-hidden="true">
              {TRIO.map((c) => (
                <img key={c} src={`/img/latas/${c}.webp`} alt="" loading="lazy" decoding="async" width="250" height="625" />
              ))}
            </div>
          </article>
          <div className="side">
            {pick('crm', 'observabilidad').map((p) => (
              <Item key={p.id} project={p} />
            ))}
          </div>
          <div className="small">
            {pick('mcp', 'encendido', 'mascotas', 'video', 'sitio', 'addons').map((p) => (
              <Item key={p.id} project={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
