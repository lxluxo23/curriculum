import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { photoSrc, thumbSrc, type PhotoId } from '../data/photos';
import { useLang } from '../i18n/useLang';

interface Props {
  photos: PhotoId[];
  /** index of the photo on top */
  at: number;
  title: string;
}

/** The little pile of prints on the sheet. */
export function Pile({ photos, at, title, onOpen }: Props & { onOpen: () => void }) {
  const { t } = useLang();
  const count = `${photos.length} ${t.off.album.photos}`;
  // The next two peek out from under the one on top.
  const pile = [2, 1, 0].map((i) => photos[(at + i) % photos.length]);
  return (
    <button type="button" className="pile" aria-label={`${count}: ${title}`} aria-haspopup="dialog" onClick={onOpen}>
      {pile.map((id) => (
        <span className="print" key={id}>
          <img src={thumbSrc(id)} alt="" width="320" height="400" loading="lazy" decoding="async" />
          <span className="n">{count}</span>
        </span>
      ))}
    </button>
  );
}

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The prints, one by one and large. Arrows, swipes and the keyboard all turn them. */
export function Album({
  photos,
  at,
  title,
  open,
  onTurn,
  onClose,
}: Props & { open: boolean; onTurn: (at: number) => void; onClose: () => void }) {
  const { t } = useLang();
  const a = t.off.album;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const pressedBackdrop = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [from, setFrom] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      nextRef.current?.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Have the neighbours ready, so turning a photo is instant.
  useEffect(() => {
    if (!open) return;
    for (const d of [1, -1]) new Image().src = photoSrc(photos[(at + d + photos.length) % photos.length]);
  }, [open, at, photos]);

  const turn = (d: 1 | -1) => {
    setFrom(d);
    onTurn((at + d + photos.length) % photos.length);
  };

  const onTouchStart = (e: TouchEvent) => {
    // Two fingers, or a page already zoomed in: that is someone looking closer, not turning.
    const single = e.touches.length === 1 && (window.visualViewport?.scale ?? 1) < 1.05;
    touch.current = single ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  };

  const id = photos[at];
  return (
    <dialog
      ref={dialogRef}
      className="album"
      aria-label={title}
      onClose={() => {
        setFrom(0);
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressedBackdrop.current) onClose();
      }}
    >
      {open && (
        <figure className="big" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <img
            key={id}
            src={photoSrc(id)}
            alt={t.off.captions[id]}
            width="1200"
            height="1500"
            style={{ '--from': from, backgroundImage: `url(${thumbSrc(id)})` } as CSSProperties}
          />
          <figcaption>
            <p aria-live="polite">
              {t.off.captions[id]}{' '}
              <span>
                {at + 1} {a.of} {photos.length}
              </span>
            </p>
            <div className="turn">
              <button type="button" aria-label={a.prev} onClick={() => turn(-1)}>
                <Arrow d="M14.5 5.5 8 12l6.5 6.5" />
              </button>
              <button type="button" aria-label={a.next} ref={nextRef} onClick={() => turn(1)}>
                <Arrow d="M9.5 5.5 16 12l-6.5 6.5" />
              </button>
              <button type="button" className="shut" onClick={onClose}>
                {a.close}
              </button>
            </div>
          </figcaption>
        </figure>
      )}
    </dialog>
  );
}
