import { useEffect, useRef, useState } from 'react';
import { TRACKS } from '../data/music';

/** The cassette's player. Never autoplays, and nothing downloads until someone presses play. */
export function useDeck() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const wantPlay = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // When the track changes, keep playing only if the deck was already rolling.
  useEffect(() => {
    const a = audioRef.current;
    if (a && wantPlay.current) a.play().catch(() => setPlaying(false));
  }, [index]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      wantPlay.current = true;
      if (a.error) a.load(); // retry after a failed download
      a.play().catch((err: unknown) => {
        // A src change aborts a pending play(); the new track keeps the intent.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        wantPlay.current = false;
        setPlaying(false);
      });
    } else {
      wantPlay.current = false;
      a.pause();
    }
  };

  const choose = (i: number) => {
    if (i === index) return toggle();
    wantPlay.current = true;
    setIndex(i);
  };

  const audioProps = {
    ref: audioRef,
    src: TRACKS[index].src,
    preload: 'none' as const,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => {
      wantPlay.current = true;
      setIndex((i) => (i + 1) % TRACKS.length);
    },
  };

  return { index, playing, toggle, choose, audioProps };
}
