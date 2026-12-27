import { useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from 'react';
import type { OffKey } from '../content';
import { TRACKS } from '../data/music';
import { ALBUMS } from '../data/photos';
import { useDeck } from '../hooks/useDeck';
import { useLang } from '../i18n/useLang';
import { Album, Pile } from './Album';
import { Moto3D } from './moto/Moto3D';
import { WindowMoto } from './moto/WindowMoto';
import { Games, Keyboard, Lamp, Manosa, Monitor, Popy, Tape } from './scene/Art';

/** Can photos (from the Monster Counter app) lined up on the shelf. */
const CANS = ['original-green', 'ultra-zero-white', 'ultra-blue', 'ultra-violet', 'ultra-red', 'ultra-fiesta-mango'];

/** Order of the "Siguiente" tour. */
const ORDER: OffKey[] = ['cats', 'moto', 'monster', 'tape', 'linux', 'games'];

/**
 * Where each object stands, in scene pixels: x, bottom and width on the
 * 1240 px wide room, then the same three (m-) on the 390 px phone version.
 */
const PLACES = {
  win: { '--x': 786, '--b': 412, '--w': 404, '--mx': 74, '--mb': 372, '--mw': 292, '--z': 1 },
  manosa: { '--x': 1094, '--b': 397, '--w': 104, '--mx': 296, '--mb': 361, '--mw': 74, '--z': 3 },
  cans: { '--x': 66, '--b': 301, '--w': 322, '--mx': 22, '--mb': 508, '--mw': 216 },
  tape: { '--x': 66, '--b': 646, '--w': 232, '--mx': 14, '--mb': 850, '--mw': 172, '--z': 3 },
  lamp: { '--x': 292, '--b': 616, '--w': 150, '--mx': 8, '--mb': 732, '--mw': 104 },
  pc: { '--x': 446, '--b': 612, '--w': 314, '--mx': 120, '--mb': 730, '--mw': 200 },
  keyboard: { '--x': 478, '--b': 652, '--w': 250, '--mx': 200, '--mb': 726, '--mw': 0 },
  popy: { '--x': 806, '--b': 650, '--w': 246, '--mx': 198, '--mb': 790, '--mw': 180, '--z': 3 },
  game: { '--x': 1064, '--b': 640, '--w': 150, '--mx': 266, '--mb': 508, '--mw': 94 },
  plank: { '--x': 52, '--y': 300, '--w': 350 },
} satisfies Record<string, Record<string, number>>;

const place = (name: keyof typeof PLACES) => PLACES[name] as CSSProperties;

const timers = new WeakMap<HTMLElement, number[]>();

/** Restart an object's little animation. Data attributes stay out of React's way. */
function nudge(el: HTMLElement) {
  timers.get(el)?.forEach((id) => window.clearTimeout(id));
  delete el.dataset.act;
  void el.offsetWidth;
  el.dataset.act = '';
  const ids = [window.setTimeout(() => delete el.dataset.act, 1600)];
  if (el.classList.contains('o-popy')) {
    el.dataset.peek = '';
    ids.push(window.setTimeout(() => delete el.dataset.peek, 2200));
  }
  timers.set(el, ids);
}

function Tally({ label }: { label: string }) {
  return (
    <>
      <svg width="190" height="34" viewBox="0 0 190 34" aria-hidden="true">
        <g stroke="#2b47c6" strokeWidth="2.6" strokeLinecap="round" fill="none">
          {[0, 46, 92, 138].map((x) => (
            <path
              key={x}
              d={`M${6 + x} 5l-1 24M${14 + x} 4l1 25M${22 + x} 6l-1 23M${30 + x} 4l0 25M${1 + x} 24L${36 + x} 9`}
            />
          ))}
        </g>
      </svg>
      <div>
        <em>{label}</em>
      </div>
    </>
  );
}

/** "Fuera de horario": a room whose objects tell their story on a sheet of paper. */
export function OffHours() {
  const { t } = useLang();
  const o = t.off;
  const deck = useDeck();
  const [selected, setSelected] = useState<OffKey>('cats');
  // Which album is on the sheet and the photo on top of its pile.
  const [album, setAlbum] = useState({ key: 'cats', at: 0 });
  const [albumOpen, setAlbumOpen] = useState(false);
  const [motoOpen, setMotoOpen] = useState(false);
  // Each time the bike is picked it turns once in its window.
  const [motoTurns, setMotoTurns] = useState(0);
  const [touched, setTouched] = useState(false);
  const [lightOn, setLightOn] = useState(true);
  const roomRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  /** Scroll just enough to keep an object clear of the sheet. */
  const keepClear = (el: HTMLElement) => {
    requestAnimationFrame(() => {
      if (!sheetRef.current) return;
      const obj = el.getBoundingClientRect();
      const sheet = sheetRef.current.getBoundingClientRect();
      // Where the sheet ends up once it sticks to the bottom of the screen.
      let sheetTop = Math.min(sheet.top, window.innerHeight - sheet.height - 14);
      // The photos stick out above it.
      const pile = sheetRef.current.querySelector('.pile')?.getBoundingClientRect();
      if (pile && obj.left < pile.right && obj.right > pile.left) sheetTop -= Math.max(0, sheet.top - pile.top);
      let top = 0;
      if (obj.top < 8) top = obj.top - 24;
      else if (obj.bottom > sheetTop - 6) top = Math.min(obj.bottom - sheetTop + 16, obj.top - 8);
      if (Math.abs(top) > 4) window.scrollBy({ top });
    });
  };

  /** From the first touch the sheet follows the scene. */
  const reveal = (el: HTMLElement) => {
    setTouched(true);
    keepClear(el);
  };

  const onFocus = (e: FocusEvent<HTMLElement>) => {
    if (touched && e.currentTarget.matches(':focus-visible')) keepClear(e.currentTarget);
  };

  /** Put an object's story on the sheet, with its photos. */
  const pick = (k: OffKey, spot: string = k) => {
    const key = ALBUMS[spot] ? spot : k;
    setSelected(k);
    if (k === 'moto') setMotoTurns((n) => n + 1);
    if (key !== album.key) setAlbum({ key, at: 0 });
  };

  const next = ORDER[(ORDER.indexOf(selected) + 1) % ORDER.length];
  const goNext = () => {
    pick(next);
    const objects = roomRef.current?.querySelectorAll<HTMLElement>(`[data-k="${next}"]`);
    if (!objects?.length) return;
    objects.forEach(nudge);
    reveal(objects[0]);
  };

  const object = (k: OffKey, name: string, spot: keyof typeof PLACES, label: string, art: ReactNode) => (
    <button
      type="button"
      className={`o o-${name}${selected === k ? ' on' : ''}${name === 'tape' && deck.playing ? ' playing' : ''}`}
      data-k={k}
      aria-label={label}
      aria-pressed={selected === k}
      style={place(spot)}
      onFocus={onFocus}
      onClick={(e) => {
        pick(k, name);
        nudge(e.currentTarget);
        reveal(e.currentTarget);
      }}
    >
      {art}
    </button>
  );
  const lift = (art: ReactNode) => <span className="lift">{art}</span>;

  const extras: Partial<Record<OffKey, ReactNode>> = {
    monster: <Tally label={o.tally} />,
    tape: (
      <ol className="tr" aria-label={o.cassette.tracklist}>
        {TRACKS.map((track, i) => (
          <li key={track.src}>
            <button type="button" aria-current={i === deck.index ? 'true' : undefined} onClick={() => deck.choose(i)}>
              {track.title} <em>{track.artist}</em>
            </button>
          </li>
        ))}
      </ol>
    ),
    games: (
      <ul>
        {o.games.map((g) => (
          <li key={g.name} className={g.fav ? 'f' : undefined}>
            {g.fav && <span aria-hidden="true">λ </span>}
            {g.name} {g.note && <em>{g.note}</em>}
          </li>
        ))}
      </ul>
    ),
  };
  const extra = extras[selected];
  const item = o.items[selected];
  const photos = ALBUMS[album.key];

  return (
    <section className={lightOn ? 'off' : 'off lights-off'} id="fuera" aria-labelledby="off-h">
      <div className={touched ? 'room touched' : 'room'} ref={roomRef}>
        <div className="grain" />
        <div className="glow" />
        <div className="sign">
          <h2 id="off-h">{o.title}</h2>
          <p>{o.lede}</p>
        </div>
        <div className="plank" style={place('plank')} />

        {object('moto', 'win', 'win', o.objects.moto, lift(<WindowMoto lit={selected === 'moto'} turns={motoTurns} />))}
        {object('cats', 'manosa', 'manosa', o.objects.manosa, lift(<Manosa />))}
        {object(
          'monster',
          'cans',
          'cans',
          o.objects.monster,
          <span className="lift cans">
            {CANS.map((c, i) => (
              <img
                key={c}
                style={{ '--i': i } as CSSProperties}
                src={`/img/latas/${c}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
                width="250"
                height="625"
              />
            ))}
          </span>,
        )}
        {object('tape', 'tape', 'tape', o.objects.tape, lift(<Tape title={o.items.tape.title} side={o.cassette.side} />))}
        <button
          type="button"
          className="o o-lamp"
          aria-label={o.objects.lamp}
          aria-pressed={lightOn}
          style={place('lamp')}
          onFocus={onFocus}
          onClick={() => setLightOn((on) => !on)}
        >
          {lift(<Lamp />)}
        </button>
        {object('linux', 'pc', 'pc', o.objects.linux, lift(<Monitor caption={o.monitor} />))}
        <div className="deco" style={place('keyboard')}>
          <Keyboard />
        </div>
        {object('cats', 'popy', 'popy', o.objects.popy, lift(<Popy />))}
        {object('games', 'game', 'game', o.objects.games, lift(<Games />))}

        <div className="air" />
        <div className="dock">
          <div className="air" />
          <div className="top-desk">
            <div className={photos ? 'sheet pics' : extra ? 'sheet' : 'sheet solo'} ref={sheetRef}>
              <div className="tell" aria-live="polite">
                <h3>{item.title}</h3>
                <p className="bd">{item.text}</p>
              </div>
              {photos && <Pile photos={photos} at={album.at} title={item.title} onOpen={() => setAlbumOpen(true)} />}
              {extra && <div className="ex">{extra}</div>}
              <div className="ft">
                {selected === 'tape' && (
                  <>
                    <button type="button" className="play" onClick={deck.toggle}>
                      {deck.playing ? o.cassette.pause : o.cassette.play}
                    </button>
                    <span className="st">
                      {deck.playing ? o.cassette.playing : o.cassette.paused}: {TRACKS[deck.index].title}
                    </span>
                  </>
                )}
                {selected === 'moto' && (
                  <button type="button" className="play" aria-haspopup="dialog" onClick={() => setMotoOpen(true)}>
                    {o.moto3d.open}
                  </button>
                )}
                <button key="next" type="button" className="nx" onClick={goNext}>
                  {o.next}: {o.items[next].title}
                </button>
              </div>
            </div>
          </div>
        </div>
        <audio {...deck.audioProps} />
      </div>
      {photos && (
        <Album
          photos={photos}
          at={album.at}
          title={item.title}
          open={albumOpen}
          onTurn={(at) => setAlbum({ ...album, at })}
          onClose={() => setAlbumOpen(false)}
        />
      )}
      <Moto3D open={motoOpen} onClose={() => setMotoOpen(false)} />
    </section>
  );
}
