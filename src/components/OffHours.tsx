import type { OffItem } from '../content';
import { useLang } from '../i18n/useLang';
import { Cassette } from './Cassette';
import { OffHoursIcon } from './Icons';

/** Can photos (from the Monster Counter app) lined up on the shelf. */
const CANS = ['original-green', 'ultra-zero-white', 'ultra-blue', 'ultra-violet', 'ultra-red', 'ultra-fiesta-mango'];

function Tally({ label }: { label: string }) {
  return (
    <span className="tally">
      <svg viewBox="0 0 150 34" aria-hidden="true" focusable="false">
        <path d="M6 4 v26 M14 3 v27 M22 5 v25 M30 4 v26 M2 24 L36 8" />
        <path d="M50 4 v26 M58 3 v27 M66 5 v25 M74 4 v26 M46 25 L80 9" />
        <path d="M94 4 v26 M102 3 v27 M110 5 v25 M118 4 v26 M90 24 L124 8" />
        <path d="M138 4 v26 M146 3 v27" />
      </svg>
      <span>{label}</span>
    </span>
  );
}

function Obj({ item, tally }: { item: OffItem; tally: string }) {
  return (
    <div className={`obj obj-${item.id}`}>
      {item.icon && <OffHoursIcon icon={item.icon} />}
      <h3>{item.title}</h3>
      {item.id === 'monster' && (
        <div className="cans-row" aria-hidden="true">
          {CANS.map((c) => (
            <img key={c} src={`/img/latas/${c}.webp`} alt="" loading="lazy" decoding="async" width="250" height="625" />
          ))}
        </div>
      )}
      <p>{item.text}</p>
      {item.games && (
        <ul className="games">
          {item.games.map((g) => (
            <li key={g.name} className={g.fav ? 'fav' : undefined}>
              <span className="gmark" aria-hidden="true">
                {g.fav ? 'λ' : '·'}
              </span>
              {g.name}
              {g.note && <span className="gnote"> — {g.note}</span>}
            </li>
          ))}
        </ul>
      )}
      {item.id === 'monster' && <Tally label={tally} />}
      {item.note && <div className="note">{item.note}</div>}
    </div>
  );
}

/** "Fuera de horario": two wooden shelves with off-hours objects. */
export function OffHours() {
  const { t } = useLang();
  const o = t.off;
  const [first, ...rest] = o.items;
  const shelfA = [first, rest[0]];
  const shelfB = rest.slice(1);
  return (
    <section className="block" id="fuera" aria-labelledby="off-h">
      <div className="wrap">
        <div className="head">
          <h2 id="off-h">{o.title}</h2>
          <p>{o.lede}</p>
        </div>
        <div className="shelf shelf-a">
          <Cassette />
          {shelfA.map((item) => (
            <Obj key={item.id} item={item} tally={o.tally} />
          ))}
        </div>
        <div className="shelf shelf-b">
          {shelfB.map((item) => (
            <Obj key={item.id} item={item} tally={o.tally} />
          ))}
        </div>
      </div>
    </section>
  );
}
