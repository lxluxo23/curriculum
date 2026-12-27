// Pure command interpreter for the hero terminal. Output is computed from the
// raw input and the current language every render, so the history re-renders
// when the language changes.
import { LINKS, LANGS, plain, type Content, type Lang } from '../content';

export interface Line {
  text: string;
  cls?: 'em' | 'err' | 'dim';
  /** optional highlighted prefix (command names, ASCII art) */
  pre?: string;
  href?: string;
}

export const BOOT = '__boot';
export const SUGGEST = '__suggest:';

/** Commands offered by Tab completion (easter eggs stay hidden). */
export const COMPLETIONS = [
  'help',
  'whoami',
  'now',
  'skills',
  'projects',
  'cv',
  'hobbies',
  'stack',
  'neofetch',
  'links',
  'lang',
  'clear',
];

/** Clickable chips under the terminal. */
export const CHIPS = ['whoami', 'now', 'projects', 'hobbies', 'neofetch', 'help'];

export type SecretKind = 'donut' | 'cat' | 'roach';

/** Hidden commands that open the secret window (not in help or Tab completion). */
const SECRETS = new Map<string, SecretKind>([
  ['donut', 'donut'],
  ['dona', 'donut'],
  ['oiia', 'cat'],
  ['gato', 'cat'],
  ['cat', 'cat'],
  ['cucaracha', 'roach'],
  ['roach', 'roach'],
]);

export function secretKind(cmd: string): SecretKind | undefined {
  return SECRETS.get(cmd);
}

/** Ask the secret window to open (it listens for this event on window). */
export function openSecret(kind: SecretKind = 'donut') {
  window.dispatchEvent(new CustomEvent<SecretKind>('lc:secret', { detail: kind }));
}

export function parse(raw: string) {
  const parts = raw.trim().split(/\s+/);
  return { cmd: (parts[0] || '').toLowerCase(), args: parts.slice(1) };
}

export function isLang(v: string): v is Lang {
  return (LANGS as string[]).includes(v);
}

export function run(raw: string, t: Content): Line[] {
  const r = t.terminal;
  if (raw === BOOT) return r.boot.map((text) => ({ text, cls: 'dim' }));
  if (raw.startsWith(SUGGEST)) return [{ text: `${r.suggestions} ${raw.slice(SUGGEST.length)}`, cls: 'dim' }];

  const { cmd, args } = parse(raw);
  const lines = (arr: string[]): Line[] => arr.map((text) => ({ text }));

  switch (cmd) {
    case 'help':
    case 'ayuda':
      return [
        { text: r.helpHead, cls: 'dim' },
        ...r.help.map(([k, v]) => ({ pre: `  ${k.padEnd(12)}`, text: v })),
        { text: r.helpFoot, cls: 'dim' },
      ];
    case 'whoami':
      return [{ text: r.whoami[0], cls: 'em' }, ...lines(r.whoami.slice(1))];
    case 'now':
    case 'ahora':
      return [{ text: plain(t.now.where), cls: 'em' }, ...t.now.items.map((s) => ({ text: `· ${plain(s)}` }))];
    case 'skills':
    case 'habilidades':
      return t.help.items.flatMap((h) => [{ text: h.title, cls: 'em' as const }, { text: `  ${h.text}` }]);
    case 'projects':
    case 'proyectos':
    case 'ls':
      return [
        ...t.made.projects.map((p) => ({ pre: `${p.id.padEnd(16)}`, text: p.title })),
        { text: r.projectsFoot, cls: 'dim', href: LINKS.github },
      ];
    case 'cv':
      return [
        ...t.cv.jobs.map((j) => ({
          pre: j.period.padEnd(14),
          text: `${j.company}${j.client ? ` (${j.client.split(': ').pop()})` : ''} · ${j.role}`,
        })),
        { text: r.cvFoot, cls: 'dim' },
      ];
    case 'hobbies':
      return lines(r.hobbies);
    case 'stack':
      return [
        { text: r.stackHead, cls: 'dim' },
        ...t.cv.tools.map((g) => ({ pre: `${g.name}: `, text: g.items.join(', ') })),
      ];
    case 'neofetch':
      return ['luis@escritorio', '---------------', ...r.neofetch.map(([k, v]) => `${k}: ${v}`)].map((text, i) =>
        i === 0 ? { text, cls: 'em' as const } : { text },
      );
    case 'links':
      return [
        { text: r.links[0], href: LINKS.github },
        { text: r.links[1], href: LINKS.linkedin },
      ];
    case 'lang': {
      const l = (args[0] || '').toLowerCase();
      return isLang(l) ? [{ text: r.langOk(l) }] : [{ text: r.langUsage, cls: 'err' }];
    }
    case 'sudo':
      return r.sudo.map((text, i) => ({ text, cls: i === 0 ? 'err' : undefined }));
    case 'monster':
    case 'lata':
    case 'can':
      return r.monster.map((text, i) => (i < 6 ? { pre: text, text: '' } : { text }));
    case 'miau':
    case 'meow':
      return r.meow.map((text, i) => (i < 3 ? { pre: text, text: '' } : { text }));
    case 'hl2':
    case 'halflife':
    case 'freeman':
    case 'lambda':
      return r.hl2.map((text, i) => (i < 5 ? { pre: text, text: '' } : { text, cls: 'em' as const }));
    case 'donut':
    case 'dona':
    case 'oiia':
    case 'gato':
    case 'cat':
    case 'cucaracha':
    case 'roach':
      return [{ text: r.secret }];
    default:
      return [{ text: r.unknown(raw.trim().split(/\s+/)[0]), cls: 'err' }];
  }
}
