import React from 'react';
import { ExternalLink, Headphones, Disc3 } from 'lucide-react';
import GlitchText from '../components/ui/GlitchText';
import SectionLabel from '../components/ui/SectionLabel';
import MiniPlayer from '../components/ui/MiniPlayer';
import { PLAYLISTS, Playlist } from '../data/music';

const platformBadge = (p: Playlist['platform']) => {
  const map: Record<Playlist['platform'], { label: string; color: string }> = {
    spotify:    { label: 'spotify',    color: 'var(--fg)' },
    youtube:    { label: 'youtube',    color: 'var(--danger)' },
    soundcloud: { label: 'soundcloud', color: 'var(--amber)' },
    bandcamp:   { label: 'bandcamp',   color: 'var(--magenta)' },
    other:      { label: 'other',      color: 'var(--fg-dim)' },
  };
  return map[p];
};

const Music: React.FC = () => {
  return (
    <main
      className="relative"
      style={{ padding: 'var(--padding-main-y) var(--padding-main-x)' }}
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-10">

        {/* HERO */}
        <section className="text-center pt-6">
          <p className="display-font text-[10px] text-[var(--amber)] mb-3 tracking-[0.3em]">
            ─── /etc/playlists ───
          </p>
          <GlitchText
            text="MUSIC.LOG"
            as="h1"
            className="display-font text-2xl sm:text-4xl mb-4 inline-block"
          />
          <p className="text-[var(--fg-dim)] text-base sm:text-lg">
            la BGM con la que compilo, debuggeo y existo
          </p>
        </section>

        {/* MINI PLAYER */}
        <section>
          <SectionLabel number="01" label="NOW_PLAYING" />
          <div className="grid md:grid-cols-3 gap-5 items-start">
            <div className="md:col-span-1">
              <MiniPlayer />
            </div>
            <div className="md:col-span-2 pixel-border bg-[var(--bg-soft)] p-5">
              <p className="display-font text-[10px] text-[var(--amber)] mb-3">
                === HOW_TO_LISTEN ===
              </p>
              <p className="text-[var(--fg)] text-base mb-3 leading-relaxed">
                Este sitio incluye un loop ambiental procedural generado con Web Audio
                (CRT hum + pad sutil). Actívalo con el ícono
                <span className="text-[var(--amber)] mx-1">♪</span>
                en el header.
              </p>
              <p className="text-[var(--fg-dim)] text-sm mb-2 leading-relaxed">
                El mini-player de la izquierda reproduce tracks reales si los
                agregas en <span className="text-[var(--amber)] mono-font">src/data/music.ts</span>.
                Funciona en cualquier página vía el comando{' '}
                <span className="text-[var(--amber)] mono-font">music</span> en el terminal.
              </p>
              <p className="text-[var(--fg-darker)] text-sm">
                Las playlists de abajo son links externos a Spotify / YouTube.
              </p>
            </div>
          </div>
        </section>

        {/* PLAYLISTS GRID */}
        <section>
          <SectionLabel number="02" label="PLAYLISTS_INDEX" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PLAYLISTS.map((p) => {
              const badge = platformBadge(p.platform);
              return (
                <a
                  key={p.name}
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full group"
                  style={{ borderBottom: 'none' }}
                >
                  <div
                    className="pixel-border bg-[var(--bg-soft)] p-4 h-full transition-all duration-200 group-hover:border-[var(--fg)] group-hover:bg-[var(--bg-deep)] group-hover:shadow-[0_0_16px_var(--border-glow)]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Disc3 className="w-7 h-7 text-[var(--fg)] group-hover:text-[var(--amber)] transition-colors" />
                      <span
                        className="display-font text-[8px] px-1.5 py-0.5 border"
                        style={{ color: badge.color, borderColor: badge.color }}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="display-font text-[11px] text-[var(--fg-bright)] mb-2 group-hover:text-[var(--amber)]">
                      {p.name}
                    </h3>
                    <p className="text-[var(--fg-dim)] text-sm mb-2 leading-snug">
                      {p.description}
                    </p>
                    <p className="text-[var(--fg-darker)] text-xs mb-3">
                      ♫ {p.tracksHint}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--amber)] group-hover:text-[var(--fg)]">
                      <ExternalLink className="w-3 h-3" /> open ↗
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-4 pb-2 text-center">
          <p className="display-font text-[9px] text-[var(--fg-darker)]">
            <Headphones className="w-3 h-3 inline mr-1 -mt-0.5" />
            sound is half the experience · type <span className="text-[var(--amber)]">music</span> in terminal
          </p>
        </footer>
      </div>
    </main>
  );
};

export default Music;
