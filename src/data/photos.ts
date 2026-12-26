// Fotos reales de «Fuera de horario». Viven en public/img/fotos/: <id>.webp (grande, 4:5)
// y <id>-m.webp (320 px, para el montoncito). El pie de cada una está en src/content.ts.
export type PhotoId =
  | 'las-dos'
  | 'manosa-macetero'
  | 'manosa-cocina'
  | 'manosa-estufa'
  | 'manosa-notebook'
  | 'manosa-mouse'
  | 'manosa-techo'
  | 'manosa-cerca'
  | 'popy-moto'
  | 'popy-notebook'
  | 'popy-techo'
  | 'popy-macetero'
  | 'moto-nieve'
  | 'monster-moto'
  | 'monster-nieve';

const MANOSA: PhotoId[] = [
  'manosa-macetero',
  'manosa-cocina',
  'manosa-estufa',
  'manosa-notebook',
  'manosa-mouse',
  'manosa-techo',
  'manosa-cerca',
];
const POPY: PhotoId[] = ['popy-moto', 'popy-notebook', 'popy-techo', 'popy-macetero'];

/** Qué fotos salen con cada objeto. Al tocar a una de las gatas, las suyas van primero. */
export const ALBUMS: Record<string, PhotoId[] | undefined> = {
  cats: ['las-dos', ...MANOSA, ...POPY],
  manosa: [...MANOSA, 'las-dos', ...POPY],
  popy: [...POPY, 'las-dos', ...MANOSA],
  moto: ['moto-nieve', 'popy-moto', 'monster-moto'],
  monster: ['monster-nieve', 'monster-moto', 'manosa-mouse'],
};

export const photoSrc = (id: PhotoId) => `/img/fotos/${id}.webp`;
export const thumbSrc = (id: PhotoId) => `/img/fotos/${id}-m.webp`;
