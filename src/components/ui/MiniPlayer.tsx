import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useMusicPlayer } from '../../contexts/MusicPlayerContext';

const MiniPlayer: React.FC = () => {
  const {
    track,
    index,
    totalTracks,
    playing,
    progress,
    duration,
    volume,
    error,
    isDemo,
    togglePlay,
    next,
    prev,
    setVolume,
  } = useMusicPlayer();

  const fmt = (s: number) => {
    if (!isFinite(s)) return '00:00';
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <div className="pixel-border bg-[var(--bg-soft)] p-3 w-full">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="display-font text-[9px] text-[var(--amber)]">
          ♫ NOW_PLAYING {isDemo && '(DEMO_MODE)'}
        </p>
        <p className="display-font text-[8px] text-[var(--fg-darker)]">
          {String(index + 1).padStart(2, '0')}/{String(totalTracks).padStart(2, '0')}
        </p>
      </div>

      <div className="flex gap-3 mb-3 items-center">
        {track.cover ? (
          <div className="pixel-border shrink-0 w-14 h-14 bg-[var(--bg-deep)] overflow-hidden">
            <img
              src={track.cover}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-[var(--fg-bright)] font-bold truncate text-base leading-tight">
            {track.title}
          </p>
          <p className="text-[var(--fg-darker)] text-sm truncate">by {track.artist}</p>
        </div>
      </div>

      {/* progress bar */}
      <div className="flex items-center gap-2 mb-3 text-[var(--fg-darker)] text-xs mono-font">
        <span>{fmt(progress)}</span>
        <div className="flex-1 h-1.5 bg-[var(--bg-deep)] border border-[var(--border)] relative">
          <div
            className="absolute left-0 top-0 h-full"
            style={{
              width: `${pct}%`,
              background: 'var(--fg)',
              boxShadow: '0 0 6px var(--fg)',
            }}
          />
        </div>
        <span>{fmt(duration)}</span>
      </div>

      {/* controls */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={prev}
            aria-label="prev"
            className="p-1.5 hover:text-[var(--amber)] text-[var(--fg)]"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            aria-label={playing ? 'pause' : 'play'}
            className="p-2 pixel-border-bright hover:bg-[var(--bg-deep)] text-[var(--fg)]"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={next}
            aria-label="next"
            className="p-1.5 hover:text-[var(--amber)] text-[var(--fg)]"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-[140px]">
          <Volume2 className="w-3.5 h-3.5 text-[var(--fg-darker)]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1 min-w-0 w-full"
            style={{ accentColor: 'var(--fg)', boxSizing: 'border-box' }}
            aria-label="volume"
          />
        </div>
      </div>

      {error && (
        <p className="text-[var(--danger)] text-xs mt-2">
          ! failed to load src — check data/music.ts
        </p>
      )}
      {isDemo && (
        <p className="text-[var(--fg-darker)] text-xs mt-2">
          edit <span className="text-[var(--amber)]">src/data/music.ts</span> to add real tracks
        </p>
      )}
    </div>
  );
};

export default MiniPlayer;
