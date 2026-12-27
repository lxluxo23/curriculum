import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLang } from '../../i18n/useLang';
import type { Ride, RideState } from './ride';

const TURN = Math.PI / 12;

/** The scene and its controls. three.js and the bike only download when this opens. */
export function MotoStage({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const m = t.off.moto3d;
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const rideRef = useRef<Ride | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  // Goes up when the browser gives back a lost WebGL context, to start over on a new canvas.
  const [life, setLife] = useState(0);
  const [state, setState] = useState<RideState>({ riding: true, apart: false });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let gone = false;
    // A canvas of its own each time: a lost WebGL context can't be used again.
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    stage.prepend(canvas);
    const onRestored = () => setLife((n) => n + 1);
    canvas.addEventListener('webglcontextrestored', onRestored);
    const observer = new ResizeObserver(() => rideRef.current?.resize());

    import('./ride')
      .then(({ createRide }) => createRide(canvas, reduced, () => gone))
      .then(
      (ride) => {
        if (!ride) return;
        rideRef.current = ride;
        observer.observe(stage);
        setStatus('ready');
      },
      (error) => {
        console.error(error);
        if (!gone) setStatus('error');
      },
    );

    return () => {
      gone = true;
      observer.disconnect();
      canvas.removeEventListener('webglcontextrestored', onRestored);
      rideRef.current?.dispose();
      rideRef.current = null;
      canvas.remove();
      setStatus('loading');
    };
  }, [reduced, life]);

  useEffect(() => {
    if (status === 'ready') rideRef.current?.set({ riding: state.riding && !reduced, apart: state.apart });
  }, [status, state, reduced]);

  // The arrows turn the bike from anywhere in the window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      rideRef.current?.turn(e.key === 'ArrowRight' ? TURN : -TURN);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ready = status === 'ready';
  return (
    <>
      <div className={ready ? 'stage ready' : 'stage'} ref={stageRef}>
        <p role="status" className={ready ? 'done' : undefined}>
          {m[status]}
        </p>
      </div>
      <figcaption>
        <p>{m.hint}</p>
        <div className="turn">
          {!reduced && (
            <button
              type="button"
              disabled={!ready}
              onClick={() => setState((s) => ({ riding: s.apart || !s.riding, apart: false }))}
            >
              {state.riding && !state.apart ? m.stop : m.ride}
            </button>
          )}
          <button type="button" disabled={!ready} onClick={() => setState((s) => ({ ...s, apart: !s.apart }))}>
            {state.apart ? m.together : m.apart}
          </button>
          <button type="button" className="shut" onClick={onClose}>
            {t.off.album.close}
          </button>
        </div>
      </figcaption>
    </>
  );
}
