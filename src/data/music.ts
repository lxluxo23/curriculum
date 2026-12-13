// Pistas del casete ("En rotación"). Los mp3 viven en public/sounds/matrix/.
export interface Track {
  title: string;
  artist: string;
  src: string;
}

export const TRACKS: Track[] = [
  {
    title: 'Technopolis',
    artist: 'YMO · Isao Takaku',
    src: '/sounds/matrix/YMO__Technopolis__mixed_2008.mp3',
  },
  {
    title: 'Synthepanzer',
    artist: 'Telan Devik',
    src: '/sounds/matrix/Telan_Devik_-_Music_for_Anti-Gravity_Racing_Games_-_05_Synthepanzer.mp3',
  },
  {
    title: 'Yokai Disco',
    artist: 'Telan Devik',
    src: '/sounds/matrix/Telan_Devik_-_Yokai_disco.mp3',
  },
  {
    title: 'Direct Lounge',
    artist: 'SleepCircle',
    src: '/sounds/matrix/Direct_Lounge_ENAwave.mp3',
  },
  {
    title: "Devik's First Colony",
    artist: 'Permanent Moon Base',
    src: '/sounds/matrix/Permanent%20Moon%20Base%20-%20Devik%27s%20first%20colony.mp3',
  },
];
