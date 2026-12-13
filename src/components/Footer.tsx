import { LINKS } from '../content';
import { useLang } from '../i18n/useLang';
import { GitHubIcon, LinkedInIcon } from './Icons';

export function Footer() {
  const { t } = useLang();
  const f = t.footer;
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-main">
          <span className="sign">{f.sign}</span>
          <p>{f.text}</p>
        </div>
        <div className="links">
          <a href={LINKS.github} rel="me noopener" target="_blank">
            <GitHubIcon />
            GitHub
          </a>
          <a href={LINKS.linkedin} rel="me noopener" target="_blank">
            <LinkedInIcon />
            LinkedIn
          </a>
        </div>
        <span className="fine">{f.fine}</span>
      </div>
    </footer>
  );
}
