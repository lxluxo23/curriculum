import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { WindowWithMoto } from '../scene/Art';
import type { Parked } from './parked';

/**
 * The window with the bike outside. The drawn bike shows first and the 3D one takes its place
 * once it's ready; without WebGL, or when saving data, the drawing stays.
 */
export function WindowMoto({ lit, turns }: { lit: boolean; turns: number }) {
  const reduced = useReducedMotion();
  const hostRef = useRef<HTMLSpanElement>(null);
  const parkedRef = useRef<Parked | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!host || connection?.saveData) return;
    let gone = false;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const onLost = () => setReady(false);
    canvas.addEventListener('webglcontextlost', onLost);
    const sizes = new ResizeObserver(() => parkedRef.current?.resize());

    // three.js and the bike only download when the room is close.
    const near = new IntersectionObserver(
      (records) => {
        if (!records.some((r) => r.isIntersecting)) return;
        near.disconnect();
        import('./parked')
          .then(({ createParked }) => createParked(canvas, () => gone))
          .then((parked) => {
            if (!parked) return;
            parkedRef.current = parked;
            sizes.observe(canvas);
            setReady(true);
          })
          .catch((error: unknown) => console.warn('The bike stays as a drawing.', error));
      },
      { rootMargin: '500px' },
    );
    near.observe(host);

    return () => {
      gone = true;
      near.disconnect();
      sizes.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      parkedRef.current?.dispose();
      parkedRef.current = null;
      canvas.remove();
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (ready) parkedRef.current?.light(lit);
  }, [ready, lit]);

  useEffect(() => {
    if (turns && !reduced) parkedRef.current?.turn();
  }, [turns, reduced]);

  return (
    <span className={ready ? 'win-moto ready' : 'win-moto'} ref={hostRef}>
      <WindowWithMoto />
    </span>
  );
}
