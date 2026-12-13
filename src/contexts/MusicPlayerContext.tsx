import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { TRACKS, Track } from '../data/music';

interface MusicPlayerContextType {
  index: number;
  track: Track;
  totalTracks: number;
  playing: boolean;
  progress: number;
  duration: number;
  volume: number;
  error: boolean;
  isDemo: boolean;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export const useMusicPlayer = () => {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) throw new Error('useMusicPlayer must be used within MusicPlayerProvider');
  return ctx;
};

export const MusicPlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [index, setIndex] = useState<number>(() => Math.floor(Math.random() * TRACKS.length));
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.6);
  const [error, setError] = useState(false);

  const track = TRACKS[index];
  const isDemo = !track?.src;

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
  }, [volume]);

  useEffect(() => {
    setError(false);
    setProgress(0);
    if (playing && audioRef.current && !isDemo) {
      audioRef.current.play().catch(() => setError(true));
    }
  }, [index, isDemo]); // eslint-disable-line

  const togglePlay = () => {
    if (isDemo) {
      setPlaying(p => !p);
      return;
    }
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => {
        setError(true);
        setPlaying(false);
      });
    }
  };

  const next = () => {
    setIndex(i => (i + 1) % TRACKS.length);
    setPlaying(true);
  };
  const prev = () => {
    setIndex(i => (i - 1 + TRACKS.length) % TRACKS.length);
    setPlaying(true);
  };

  const onTime = () => {
    const a = audioRef.current;
    if (!a) return;
    setProgress(a.currentTime);
    setDuration(a.duration || 0);
  };

  return (
    <MusicPlayerContext.Provider
      value={{
        index,
        track,
        totalTracks: TRACKS.length,
        playing,
        progress,
        duration,
        volume,
        error,
        isDemo,
        togglePlay,
        next,
        prev,
        setVolume: setVolumeState,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        src={track?.src || undefined}
        onTimeUpdate={onTime}
        onLoadedMetadata={onTime}
        onEnded={next}
        onError={() => setError(true)}
        preload="metadata"
      />
    </MusicPlayerContext.Provider>
  );
};
