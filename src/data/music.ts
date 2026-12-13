// =====================================================================
// MUSIC DATA — edit this file to swap your real tracks / playlists.
// `src` puede ser una URL absoluta, una ruta /public/, o quedar vacío
// (el mini-player marca el track como "demo" si no hay audio).
// =====================================================================

export interface Track {
  title: string;
  artist: string;
  src?: string;          // URL del audio (mp3/ogg/etc)
  cover?: string;        // opcional: URL imagen cuadrada
  link?: string;         // opcional: link externo (Spotify/YT)
}

export interface Playlist {
  name: string;
  description: string;
  tracksHint: string;    // descripción corta de qué hay dentro
  link: string;          // URL externa
  platform: 'spotify' | 'youtube' | 'soundcloud' | 'bandcamp' | 'other';
}

/**
 * Tracks reproducibles desde el mini-player.
 * Por defecto están vacíos — el player muestra "DEMO MODE" hasta que
 * agregues `src`. Puedes hostear archivos en /public/music/ y poner
 * src: '/music/foo.mp3'.
 */
export const TRACKS: Track[] = [
  {
    title: 'Direct Lounge',
    artist: 'SleepCircle',
    src: '/sounds/matrix/Direct_Lounge_ENAwave.mp3',
    cover: '/sounds/matrix/directLounge.png',
  },
  {
    title: 'Synthepanzer',
    artist: 'Telan Devik',
    src: '/sounds/matrix/Telan_Devik_-_Music_for_Anti-Gravity_Racing_Games_-_05_Synthepanzer.mp3',
    cover: '/sounds/matrix/Synthepanzer.png',
  },
  {
    title: 'Yokai Disco',
    artist: 'Telan Devik',
    src: '/sounds/matrix/Telan_Devik_-_Yokai_disco.mp3',
    cover: '/sounds/matrix/yokai-disco.png',
  },
  {
    title: 'Technopolis',
    artist: 'YMO (Isao Takaku cover)',
    src: '/sounds/matrix/YMO__Technopolis__mixed_2008.mp3',
    cover: '/sounds/matrix/ymoTechnopolis.jpg',
  },
  {
    title: "Devik's First Colony",
    artist: 'Permanent Moon Base',
    src: '/sounds/matrix/Permanent Moon Base - Devik%27s first colony.mp3',
    cover: '/sounds/matrix/deviks-first-colony.png',
  },
];

/**
 * Playlists mostradas en /music — son links externos.
 * Reemplaza con las tuyas reales.
 */
export const PLAYLISTS: Playlist[] = [
  {
    name: 'CODING_FOCUS',
    description: 'Lofi + ambient para sesiones largas de Spring Boot.',
    tracksHint: 'lofi · chillhop · jazz instrumental',
    link: 'https://open.spotify.com/playlist/37i9dQZF1DX0SM0LYsmbMT',
    platform: 'spotify',
  },
  {
    name: 'SYNTHWAVE_NIGHT',
    description: 'Para sesiones de debugging de madrugada.',
    tracksHint: 'synthwave · retrowave · outrun',
    link: 'https://open.spotify.com/playlist/37i9dQZF1DX8GjsySVQTuc',
    platform: 'spotify',
  },
  {
    name: 'NIN_FAVORITES',
    description: 'Industrial / electronic favorites de toda la vida.',
    tracksHint: 'Nine Inch Nails · The Prodigy · Aphex Twin',
    link: 'https://www.youtube.com/results?search_query=nine+inch+nails+best',
    platform: 'youtube',
  },
  {
    name: 'LATIN_ROCK_CL',
    description: 'Rock chileno · raíces del barrio.',
    tracksHint: 'Los Tres · Lucybell · Los Bunkers',
    link: 'https://open.spotify.com/playlist/37i9dQZF1DX2OSe0vbgXFb',
    platform: 'spotify',
  },
  {
    name: 'GAMEDEV_OST',
    description: 'OSTs de juegos que escuchan mientras codeo.',
    tracksHint: 'Hollow Knight · Celeste · Hotline Miami',
    link: 'https://open.spotify.com/playlist/37i9dQZF1DX8VWfBP2yYL3',
    platform: 'spotify',
  },
  {
    name: 'CRT_AMBIENT',
    description: 'Pads y drones para fondo (este sitio tiene uno procedural ;)',
    tracksHint: 'ambient · drone · field',
    link: 'https://www.youtube.com/results?search_query=ambient+crt+drone',
    platform: 'youtube',
  },
];
