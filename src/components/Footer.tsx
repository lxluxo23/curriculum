import { LINKS } from '../content';
import { useLang } from '../i18n/useLang';

export function Footer() {
  const { t } = useLang();
  const f = t.footer;
  return (
    <footer className="foot">
      <div className="wrap">
        <div>
          <p className="sign-off">{f.sign}</p>
          <p>
            {f.text}{' '}
            <a href={LINKS.github} rel="me noopener" target="_blank">
              GitHub
            </a>{' '}
            {f.or}{' '}
            <a href={LINKS.linkedin} rel="me noopener" target="_blank">
              LinkedIn
            </a>
            .
          </p>
          <small>{f.fine}</small>
        </div>
      </div>
    </footer>
  );
}
