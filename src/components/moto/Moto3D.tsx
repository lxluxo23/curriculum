import { useEffect, useRef } from 'react';
import { useLang } from '../../i18n/useLang';
import { MotoStage } from './MotoStage';

/** Window with the MRC 300 in 3D. Dragging, the arrows and two buttons play with it. */
export function Moto3D({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="album"
      aria-label={t.off.moto3d.title}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Only when the press also began outside, so dragging the bike out of the frame keeps it open.
        if (e.target === e.currentTarget && pressedBackdrop.current) onClose();
      }}
    >
      {open && (
        <figure className="big ride">
          <MotoStage onClose={onClose} />
        </figure>
      )}
    </dialog>
  );
}
