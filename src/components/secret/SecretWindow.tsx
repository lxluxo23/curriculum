import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/useLang';
import { useKonami } from '../../hooks/useKonami';
import type { SecretKind } from '../../terminal/commands';

// three.js only downloads when someone finds the secret.
const Donut = lazy(() => import('./Donut'));
const Model = lazy(() => import('./Model'));

const KINDS: SecretKind[] = ['donut', 'cat', 'roach'];

/** Hidden window with the 3D toys. Opens with the Konami code or the terminal's hidden commands. */
export function SecretWindow() {
  const { t } = useLang();
  const [kind, setKind] = useState<SecretKind | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);

  const open = useCallback((k: SecretKind) => {
    lastFocus.current = document.activeElement;
    setKind(k);
  }, []);
  const close = useCallback(() => {
    setKind(null);
    (lastFocus.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, []);

  useKonami(useCallback(() => open('donut'), [open]));

  useEffect(() => {
    const onSecret = (e: Event) => open((e as CustomEvent<SecretKind>).detail || 'donut');
    window.addEventListener('lc:secret', onSecret);
    return () => window.removeEventListener('lc:secret', onSecret);
  }, [open]);

  useEffect(() => {
    if (!kind) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kind, close]);

  if (!kind) return null;
  const s = t.secret;

  return (
    <div className="secret-backdrop" onClick={close}>
      <div
        className="secret-win"
        role="dialog"
        aria-modal="true"
        aria-label={s.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="term-bar">
          <div className="knobs" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="term-title">luis@escritorio: ~/.{s.title}</div>
          <button ref={closeRef} type="button" className="secret-close" onClick={close} aria-label={s.close}>
            ×
          </button>
        </div>
        <div className="secret-tabs" role="tablist">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={k === kind}
              className={k === kind ? 'on' : undefined}
              onClick={() => setKind(k)}
            >
              {s.tabs[k]}
            </button>
          ))}
        </div>
        <div className="secret-stage">
          <Suspense fallback={<p className="secret-loading">{s.loading}</p>}>
            {kind === 'donut' ? <Donut /> : <Model key={kind} kind={kind} />}
          </Suspense>
        </div>
        <p className="secret-hint">{s.hint}</p>
      </div>
    </div>
  );
}
