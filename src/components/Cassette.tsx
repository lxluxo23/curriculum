import { useEffect, useRef, useState } from 'react';
import { TRACKS } from '../data/music';
import { useLang } from '../i18n/useLang';

/** "En rotación": a cassette that really plays the tracks. Reels spin only while playing. Never autoplays. */
export function Cassette() {
  const { t } = useLang();
  const c = t.off.cassette;
  const audioRef = useRef<HTMLAudioElement>(null);
  const wantPlay = useRef(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const track = TRACKS[idx];

  // When the track changes, keep playing only if the deck was already rolling.
  useEffect(() => {
    const a = audioRef.current;
    if (a && wantPlay.current) a.play().catch(() => setPlaying(false));
  }, [idx]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      wantPlay.current = true;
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

  const go = (delta: number) => setIdx((i) => (i + delta + TRACKS.length) % TRACKS.length);

  return (
    <div className={playing ? 'cassette playing' : 'cassette'}>
      <div className="label">
        <h3>{c.title}</h3>
        <div className="side">{c.side}</div>
        <ol className="tracks" aria-label={c.tracklist}>
          {TRACKS.map((tr, i) => (
            <li key={tr.src} aria-current={i === idx ? 'true' : undefined}>
              <button
                type="button"
                onClick={() => {
                  if (i === idx) return toggle();
                  wantPlay.current = true;
                  setIdx(i);
                }}
              >
                {tr.title} <em>{tr.artist}</em>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="reels" aria-hidden="true">
        <div className="reel" />
        <div className="reel" />
      </div>
      <div className="deck">
        <button type="button" onClick={() => go(-1)} aria-label={c.prev} title={c.prev}>
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d="M3 2v10M12 2L5 7l7 5z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
        <button type="button" className="play" onClick={toggle} aria-pressed={playing}>
          {playing ? c.pause : c.play}
        </button>
        <button type="button" onClick={() => go(1)} aria-label={c.next} title={c.next}>
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d="M11 2v10M2 2l7 5-7 5z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      <p className="deck-status" aria-live="polite">
        {playing ? c.playing : c.paused}: {track.title} · {track.artist}
      </p>
      <audio
        ref={audioRef}
        src={track.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          wantPlay.current = true;
          go(1);
        }}
      />
    </div>
  );
}
