import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/useLang';
import { useKonami } from '../../hooks/useKonami';
import { ErrorBoundary } from '../ErrorBoundary';
import type { SecretKind } from '../../terminal/commands';

// Lazy chunks. three.js is normally already loaded by the terminal donut.
const Donut = lazy(() => import('./Donut'));
const Model = lazy(() => import('./Model'));

const KINDS: SecretKind[] = ['donut', 'cat', 'roach'];

/** Hidden window with the 3D toys. Opens with the Konami code or the terminal's hidden commands. */
export function SecretWindow() {
  const { t } = useLang();
  const [kind, setKind] = useState<SecretKind | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const lastFocus = useRef<Element | null>(null);

  const open = useCallback((k: SecretKind) => {
    if (!dialogRef.current?.open) lastFocus.current = document.activeElement;
    setKind(k);
  }, []);
  const close = useCallback(() => setKind(null), []);

  useKonami(useCallback(() => open('donut'), [open]));

  useEffect(() => {
    const onSecret = (e: Event) => open((e as CustomEvent<SecretKind>).detail || 'donut');
    window.addEventListener('lc:secret', onSecret);
    return () => window.removeEventListener('lc:secret', onSecret);
  }, [open]);

  // showModal() makes the page behind inert, so focus stays inside the window.
  const isOpen = kind !== null;
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => (lastFocus.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, [isOpen]);

  if (!kind) return null;
  const s = t.secret;

  return (
    <dialog
      ref={dialogRef}
      className="secret-backdrop"
      aria-label={s.title}
      onClose={close}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Only when the press also began outside, so dragging out of the window keeps it open.
        if (e.target === e.currentTarget && pressedBackdrop.current) close();
      }}
    >
      <div className="secret-win">
        <div className="term-bar">
          <div className="knobs" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="term-title">luis@escritorio: ~/.{s.title}</div>
          <button type="button" className="secret-close" onClick={close} aria-label={s.close}>
            ×
          </button>
        </div>
        <div className="secret-tabs" role="group" aria-label={s.title}>
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kind}
              className={k === kind ? 'on' : undefined}
              onClick={() => setKind(k)}
            >
              {s.tabs[k]}
            </button>
          ))}
        </div>
        <div className="secret-stage">
          <ErrorBoundary key={kind} fallback={<p className="secret-loading">{s.error}</p>}>
            <Suspense fallback={<p className="secret-loading">{s.loading}</p>}>
              {kind === 'donut' ? <Donut /> : <Model kind={kind} />}
            </Suspense>
          </ErrorBoundary>
        </div>
        <p className="secret-hint">{s.hint}</p>
      </div>
    </dialog>
  );
}
