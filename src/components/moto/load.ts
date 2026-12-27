import type { Moto } from '../../moto/moto';

/** `true` builds the bike from the code in src/moto, piece by piece, instead of loading the model file. */
const DESDE_CODIGO: boolean = false;

const pause = () => new Promise((resolve) => setTimeout(resolve));

/** Build the bike bit by bit, letting the page breathe in between. */
async function build(cancelled: () => boolean): Promise<Moto | null> {
  const { pasosMoto } = await import('../../moto');
  const steps = pasosMoto();
  for (;;) {
    await pause();
    if (cancelled()) return null;
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** The bike, ready to put in a scene. Returns null if `cancelled` before it was ready. */
export async function loadMoto(cancelled: () => boolean): Promise<Moto | null> {
  if (DESDE_CODIGO) return build(cancelled);
  const { cargarMoto } = await import('../../moto/archivo');
  if (cancelled()) return null;
  const moto = await cargarMoto();
  if (!cancelled()) return moto;
  moto.liberar();
  return null;
}
