import { UserInfo, CommandOutput } from '@/types/terminal'
import { generateFileSystem } from './FileSystem'
import { TRACKS, PLAYLISTS } from '@/data/music'

const SOCIAL = {
  github: 'https://github.com/lxluxo23',
  linkedin: 'https://www.linkedin.com/in/lcespedessep/',
  email: 'luis.cespedes.sep01@gmail.com',
}

const ASCII_BANNER = `
  ██╗     ██╗   ██╗██╗███████╗
  ██║     ██║   ██║██║██╔════╝
  ██║     ██║   ██║██║███████╗
  ██║     ██║   ██║██║╚════██║
  ███████╗╚██████╔╝██║███████║
  ╚══════╝ ╚═════╝ ╚═╝╚══════╝
  ┌──────────────────────────┐
  │  full_stack.developer    │
  │  > welcome to portfolio  │
  └──────────────────────────┘
`

const RPG_SKILLS: Array<[string, number, number]> = [
  ['Java / Spring Boot',    9, 4],
  ['JavaScript/TypeScript', 8, 3],
  ['Python',                8, 3],
  ['AWS (Bedrock/Lambda)',  7, 3],
  ['Google Cloud',          7, 2],
  ['SQL',                   8, 3],
  ['Docker/Linux',          7, 2],
  ['Angular / React',       7, 2],
  ['AI Agents / MCP',       7, 3],
]

const TIMELINE: Array<[string, string, string]> = [
  ['2025 — actual',      'NTT DATA · cliente LATAM',      'AI Engineer · Bedrock/Lambda + GCP + MCPs + Playwright'],
  ['2023 — 2025',        'Valposystems',                  'Programador Full Stack · EVAST · SOAP/Spring/Angular'],
  ['2022',               'Gas Maule SPA',                 'Full Stack + Mobile · Laravel/Flutter/Android · Huawei Cloud'],
  ['2021 — 2022',        'Grupo Firma Holding',           'Líder team RRHH · Node 16 + Angular 13 + MySQL'],
  ['2021',               'Ceho Servicios',                'Soporte terreno V/VI/VII/VIII · Atos/Totalpack'],
  ['2019 — 2020',        'Colegio San Ignacio de Talca',  'Encargado informático · AD · redes LAN'],
  ['2018 — 2019',        'Clínica Lircay',                'Soporte + dev PHP · sistemas clínicos'],
]

export class CommandProcessor {
  private currentPath: string
  private fileSystem: ReturnType<typeof generateFileSystem>

  constructor(info: UserInfo) {
    this.currentPath = '/home/user'
    this.fileSystem = generateFileSystem(info)
  }

  processCommand(cmd: string): CommandOutput | null {
    const [command, ...args] = cmd.trim().toLowerCase().split(' ')

    switch (command) {
      case 'clear':
      case 'cls':
        return null

      case 'help':
        return { command: cmd, output: this.getHelpText() }

      case 'pwd':
        return { command: cmd, output: this.currentPath }

      case 'ls':
      case 'dir':
        return this.handleLs()

      case 'cat':
        return this.handleCat(args)

      case 'tree':
        return this.handleTree()

      case 'whoami':
        return { command: cmd, output: this.whoami() }

      case 'skills':
        return { command: cmd, output: this.skills() }

      case 'experience':
      case 'xp':
        return { command: cmd, output: this.experience() }

      case 'socials':
      case 'social':
        return { command: cmd, output: this.socials() }

      case 'banner':
        return {
          command: cmd,
          output: (
            <pre className="text-[var(--fg)] whitespace-pre-wrap text-xs sm:text-sm" style={{ textShadow: '0 0 8px var(--border-glow)' }}>
              {ASCII_BANNER}
            </pre>
          ),
        }

      case 'echo':
        return { command: cmd, output: args.join(' ') || '' }

      case 'date':
        return { command: cmd, output: new Date().toString() }

      case 'uname':
        return { command: cmd, output: 'PortfolioOS 1.0.0 phosphor-crt x86_64 GNU/Underground' }

      case 'play':
        return {
          command: cmd,
          output: (
            <div className="text-[var(--fg-dim)]">
              <p>&gt; ¿quieres jugar? prueba el Konami code:</p>
              <p className="display-font text-[10px] text-[var(--amber)] mt-2 tracking-widest">
                ↑ ↑ ↓ ↓ ← → ← → B A
              </p>
              <p className="text-xs mt-2 text-[var(--fg-darker)]">(disponible en cualquier página)</p>
            </div>
          ),
        }

      case 'lang':
        if (args[0]) {
          return {
            command: cmd,
            output: `language switcher coming soon (intent: ${args[0]})`,
          }
        }
        return { command: cmd, output: 'usage: lang <es|en>' }

      case 'theme':
        return this.handleTheme(args)

      case 'music':
      case 'playlist':
      case 'np':
        return { command: cmd, output: this.music() }

      case 'cv':
      case 'resume':
        return {
          command: cmd,
          output: 'Opening CV page... → /cv',
          action: 'navigate',
          path: '/cv',
        }

      case 'home':
      case 'back':
        return {
          command: cmd,
          output: 'Going home... → /',
          action: 'navigate',
          path: '/',
        }

      case 'cd':
        if (args[0] === 'music') {
          return { command: cmd, output: 'cd: → /music', action: 'navigate', path: '/music' }
        }
        if (args[0] === '~' || args[0] === '/' || !args[0]) {
          return { command: cmd, output: 'cd: → /', action: 'navigate', path: '/' }
        }
        return { command: cmd, output: `cd: ${args[0]}: No such directory` }

      case 'projects':
        return {
          command: cmd,
          output: (
            <div className="text-[var(--fg-dim)]">
              <p className="text-[var(--amber)] font-bold mb-2">&gt; projects coming soon 🚧</p>
              <p>Mientras tanto, mira <span className="text-[var(--fg)]">experience</span> o visita
                <a href={SOCIAL.github} target="_blank" rel="noopener noreferrer" className="text-[var(--amber)] ml-1">@lxluxo23 en GitHub</a>.
              </p>
            </div>
          ),
        }

      case 'contact':
        return {
          command: cmd,
          output: this.socials(),
        }

      case 'exit':
      case 'quit':
        return {
          command: cmd,
          output: 'lol no. type `home` para volver al inicio.',
        }

      case '':
        return null

      default:
        return {
          command: cmd,
          output: `bash: ${command}: command not found. type 'help' for available commands.`,
        }
    }
  }

  private whoami(): JSX.Element {
    return (
      <div className="text-[var(--fg)] leading-relaxed">
        <p><span className="text-[var(--amber)]">name:</span> Luis Esteban Céspedes Sepulveda</p>
        <p><span className="text-[var(--amber)]">role:</span> Software Engineer · AI / Cloud + Full Stack</p>
        <p><span className="text-[var(--amber)]">now:</span> NTT DATA · cliente LATAM (remoto)</p>
        <p><span className="text-[var(--amber)]">base:</span> Talca, Chile (remote-friendly)</p>
        <p><span className="text-[var(--amber)]">xp:</span> 4+ años full-time</p>
        <p className="mt-2 text-[var(--fg-dim)]">
          Actualmente construyo agentes de IA sobre Amazon Bedrock + AWS Lambda y backends en GCP,
          incluyendo MCP servers y automatizaciones con Playwright. Background fuerte en Java/Spring
          (EVAST, sistemas RRHH, integraciones SOAP), y cómodo en stack completo:
          Angular/React, SQL/NoSQL, Linux + Docker.
        </p>
      </div>
    )
  }

  private skills(): JSX.Element {
    const renderBar = (level: number) => {
      const max = 10
      const filled = '█'.repeat(level)
      const empty = '░'.repeat(max - level)
      return `[${filled}${empty}]`
    }
    return (
      <div className="font-mono">
        <p className="display-font text-[10px] text-[var(--amber)] mb-3">=== SPELL_BOOK ===</p>
        <pre className="text-[var(--fg)] text-xs sm:text-sm leading-relaxed whitespace-pre">
{RPG_SKILLS.map(([name, lvl]) => `  L${lvl.toString().padStart(2, '0')}  ${name.padEnd(22)} ${renderBar(lvl)}`).join('\n')}
        </pre>
        <p className="text-xs text-[var(--fg-darker)] mt-3">
          (DB: MySQL, PostgreSQL, MS SQL, Oracle, MariaDB, MongoDB, Redis, Cassandra)
        </p>
      </div>
    )
  }

  private experience(): JSX.Element {
    return (
      <div>
        <p className="display-font text-[10px] text-[var(--amber)] mb-3">=== TIMELINE ===</p>
        <div className="space-y-3">
          {TIMELINE.map(([when, where, what]) => (
            <div key={when} className="border-l-2 border-[var(--border-bright)] pl-3">
              <p className="display-font text-[10px] text-[var(--amber)]">{when}</p>
              <p className="text-[var(--fg)] font-bold">{where}</p>
              <p className="text-[var(--fg-dim)] text-sm">{what}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--fg-darker)] mt-4">
          &gt; `cv` para ver el CV completo
        </p>
      </div>
    )
  }

  private handleTheme(args: string[]): CommandOutput {
    const valid = ['phosphor', 'amber', 'muted', 'blue', 'paper']
    if (!args[0]) {
      const current = (typeof document !== 'undefined'
        ? document.documentElement.getAttribute('data-theme')
        : null) || 'phosphor'
      return {
        command: 'theme',
        output: (
          <div className="text-[var(--fg-dim)]">
            <p>current: <span className="text-[var(--amber)]">{current}</span></p>
            <p className="mt-1">available: {valid.map((t) => (
              <span key={t} className="text-[var(--fg)] mr-2">{t}</span>
            ))}</p>
            <p className="text-xs text-[var(--fg-darker)] mt-2">
              usage: theme &lt;name&gt; · ej: <span className="text-[var(--amber)]">theme amber</span>
            </p>
          </div>
        ),
      }
    }
    const name = args[0].toLowerCase()
    if (!valid.includes(name)) {
      return { command: 'theme', output: `theme: '${name}' not found. available: ${valid.join(', ')}` }
    }
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', name)
      try { localStorage.setItem('portfolio-theme', name) } catch {}
    }
    return { command: 'theme', output: `theme set → ${name} ✓` }
  }

  private music(): JSX.Element {
    return (
      <div className="text-[var(--fg-dim)]">
        <p className="display-font text-[10px] text-[var(--amber)] mb-2">=== TRACKS ===</p>
        <ul className="mb-3 space-y-0.5">
          {TRACKS.map((t, i) => (
            <li key={i} className="text-[var(--fg)] text-sm">
              <span className="text-[var(--fg-darker)] mono-font">
                {String(i + 1).padStart(2, '0')}.
              </span>{' '}
              <span className="text-[var(--fg-bright)]">{t.title}</span>
              <span className="text-[var(--fg-darker)]"> — {t.artist}</span>
              {!t.src && <span className="text-[var(--magenta)] text-xs ml-2">(demo)</span>}
            </li>
          ))}
        </ul>
        <p className="display-font text-[10px] text-[var(--amber)] mb-2">=== PLAYLISTS ===</p>
        <ul className="space-y-0.5">
          {PLAYLISTS.map((p, i) => (
            <li key={i} className="text-sm">
              <span className="text-[var(--fg-darker)] mono-font">
                {String(i + 1).padStart(2, '0')}.
              </span>{' '}
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[var(--fg)]">
                {p.name}
              </a>
              <span className="text-[var(--fg-darker)]"> ({p.platform})</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-[var(--fg-darker)] mt-3">
          tip: <span className="text-[var(--amber)]">cd music</span> abre la ruta /music ·
          activa el BGM ambient con el ícono ♪ del header
        </p>
      </div>
    )
  }

  private socials(): JSX.Element {
    return (
      <div className="text-[var(--fg-dim)]">
        <p className="mb-1">📧 <span className="text-[var(--amber)]">email:</span>{' '}
          <a href={`mailto:${SOCIAL.email}`} className="text-[var(--fg)]">{SOCIAL.email}</a>
        </p>
        <p className="mb-1">🐙 <span className="text-[var(--amber)]">github:</span>{' '}
          <a href={SOCIAL.github} target="_blank" rel="noopener noreferrer" className="text-[var(--fg)]">@lxluxo23</a>
        </p>
        <p className="mb-1">💼 <span className="text-[var(--amber)]">linkedin:</span>{' '}
          <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className="text-[var(--fg)]">@lcespedessep</a>
        </p>
        <p className="mb-1">📍 <span className="text-[var(--amber)]">location:</span> Talca, Chile</p>
        <p className="mt-3 text-[var(--fg)]">&gt; let's build something cool together.</p>
      </div>
    )
  }

  private getHelpText(): JSX.Element {
    const groups: Array<{ title: string; cmds: Array<[string, string]> }> = [
      {
        title: 'NAVIGATION',
        cmds: [
          ['home / back', 'volver al inicio'],
          ['cv / resume', 'ver curriculum vitae'],
          ['music / np', 'ir a /music o ver tracks'],
          ['cd <dir>', 'cd music | cd ~'],
          ['clear / cls', 'limpiar pantalla'],
        ],
      },
      {
        title: 'INFO',
        cmds: [
          ['whoami', 'sobre mí (resumen)'],
          ['skills', 'spell book / habilidades técnicas'],
          ['experience / xp', 'timeline laboral'],
          ['socials / contact', 'links de contacto'],
          ['neofetch', 'info del sistema (estilo Linux)'],
          ['banner', 'imprime el banner ASCII'],
        ],
      },
      {
        title: 'FILESYSTEM',
        cmds: [
          ['ls / dir', 'listar archivos del directorio'],
          ['pwd', 'directorio actual'],
          ['cat <file>', 'leer un archivo'],
          ['tree', 'mostrar árbol de carpetas'],
        ],
      },
      {
        title: 'SYSTEM',
        cmds: [
          ['date', 'fecha y hora actual'],
          ['uname', 'info del SO'],
          ['echo <txt>', 'imprimir texto'],
          ['theme [name]', 'phosphor|amber|muted|blue|paper'],
          ['lang <es|en>', 'cambiar idioma (wip)'],
          ['play', 'easter egg'],
        ],
      },
    ]

    return (
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="display-font text-[10px] text-[var(--amber)] mb-2">=== {g.title} ===</p>
            {g.cmds.map(([cmd, desc]) => (
              <div key={cmd} className="flex gap-3 text-sm">
                <span className="text-[var(--fg)] font-bold w-32 shrink-0">{cmd}</span>
                <span className="text-[var(--fg-dim)]">{desc}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  private handleLs(): CommandOutput {
    const currentDir = this.fileSystem[this.currentPath as keyof typeof this.fileSystem]
    return {
      command: 'ls',
      output: currentDir ? Object.keys(currentDir).join('  ') : 'directory not found',
    }
  }

  private handleCat(args: string[]): CommandOutput {
    if (args.length === 0) {
      return { command: 'cat', output: 'usage: cat <filename>' }
    }
    const currentDir = this.fileSystem[this.currentPath as keyof typeof this.fileSystem]
    const fileName = args[0]
    if (currentDir && currentDir[fileName as keyof typeof currentDir]) {
      return {
        command: 'cat ' + fileName,
        output: currentDir[fileName as keyof typeof currentDir],
      }
    }
    return { command: 'cat ' + fileName, output: `cat: ${fileName}: No such file or directory` }
  }

  private handleTree(): CommandOutput {
    const treeStructure = `
~/
├── about.txt
├── skills.txt
├── contact.txt
├── experience.txt
├── projects/
│   ├── evast/        (en producción · Spring + Angular 8)
│   ├── rrhh-system/  (Node 16 + Angular 13)
│   ├── gas-maule/    (Laravel + Flutter)
│   └── ...
└── stack/
    ├── languages: java, ts, python, php, .net
    ├── frameworks: spring-boot, laravel, react, angular, node, flask
    ├── databases: mysql, postgres, oracle, mssql, mariadb, mongo, redis, cassandra
    ├── devops: docker, jenkins, gh-actions, linux
    └── cloud: railway, vpn (wireguard), huawei
    `.trim()

    return {
      command: 'tree',
      output: (
        <pre className="text-[var(--fg)] whitespace-pre-wrap text-xs sm:text-sm">
          {treeStructure}
        </pre>
      ),
    }
  }
}
