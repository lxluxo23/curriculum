// =====================================================================
// CONTENIDO DEL SITIO — todo lo que se ve en lcespedes.dev sale de aquí.
// Edita este archivo para actualizar el CV, los textos y la terminal.
// Cada bloque existe en español (es) y en inglés (en).
//
// Texto con **doble asterisco** se muestra en negrita.
//
// Reglas de privacidad: solo el nombre "Luis", solo "Chile" como lugar,
// sin edad, sin fecha de nacimiento, sin correo.
// =====================================================================

import type { PhotoId } from './data/photos';

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

/* ---------- datos que no cambian con el idioma ---------- */
export const LINKS = {
  github: 'https://github.com/lxluxo23',
  githubLabel: 'github.com/lxluxo23',
  linkedin: 'https://www.linkedin.com/in/lcespedessep',
  linkedinLabel: 'linkedin.com/in/lcespedessep',
  site: 'lcespedes.dev',
  azureAi: 'https://learn.microsoft.com/api/credentials/share/es-es/LuisCespedesSepulveda-7672/26A85DE77812576D?sharingId=48569BDE569054F4',
  monsterCounter: 'https://play.google.com/store/apps/details?id=com.monstercounter.app',
};

/** Quita las marcas **negrita** para usos en texto plano (terminal, impresión). */
export const plain = (s: string) => s.replace(/\*\*/g, '');

/* ---------- tipos ---------- */
export interface Project {
  id: string;
  title: string;
  where: string;
  text: string;
  tech: string;
  /** lo más destacado, en renglones cortos */
  points?: string[];
  /** versión más sobria para el CV impreso */
  printText?: string;
  link?: { href: string; label: string };
}

export interface Job {
  period: string;
  company: string;
  client?: string;
  role: string;
  /** el trabajo actual no lo lleva: se cuenta en «Estos días» y en print.currentJob */
  work?: string;
  current?: boolean;
}

export interface Education {
  title: string;
  place: string;
  /** dónde comprobarlo */
  href?: string;
}

export interface ToolGroup {
  name: string;
  items: string[];
  highlight?: boolean;
}

/** Lo que se puede tocar en la habitación de «Fuera de horario». */
export type OffKey = 'cats' | 'moto' | 'monster' | 'tape' | 'linux' | 'games';

export interface OffItem {
  title: string;
  text: string;
}

export interface Content {
  meta: { title: string; description: string };
  ui: {
    skip: string;
    navLabel: string;
    nav: { estosDias: string; cosas: string; cosasMore: string; fuera: string; trayectoria: string };
    langLabel: string;
  };
  hero: {
    /** título y bajada, un renglón por elemento */
    hi: string[];
    sub: string[];
    lede: string;
    tag: string;
  };
  term: {
    label: string;
    screenLabel: string;
    inputLabel: string;
    chipsLabel: string;
    hint: string;
  };
  now: {
    title: string;
    updated: string;
    sticky: string;
    where: string;
    items: string[];
  };
  help: {
    title: string;
    lede: string;
    items: { title: string; text: string }[];
  };
  made: {
    title: string;
    lede: string;
    /** «Trabajo, con Rust, Tauri y Vue» */
    uses: string;
    and: string;
    projects: Project[];
  };
  off: {
    title: string;
    lede: string;
    items: Record<OffKey, OffItem>;
    /** nombre accesible de cada objeto del dibujo */
    objects: { moto: string; popy: string; manosa: string; monster: string; tape: string; linux: string; games: string; lamp: string };
    /** el favorito lleva la lambda */
    games: { name: string; note?: string; fav?: boolean }[];
    tally: string;
    next: string;
    monitor: string;
    cassette: { side: string; play: string; pause: string; playing: string; paused: string; tracklist: string };
    album: { photos: string; of: string; prev: string; next: string; close: string };
    /** la moto en 3D: botón de la ficha y controles de su ventana */
    moto3d: { open: string; title: string; hint: string; ride: string; stop: string; apart: string; together: string; loading: string; ready: string; error: string };
    /** texto alternativo de cada foto, para lectores de pantalla; no se ve en la página */
    captions: Record<PhotoId, string>;
  };
  cv: {
    title: string;
    lede: string;
    /** remite a «Estos días» en el trabajo actual */
    detail: string;
    jobs: Job[];
    eduTitle: string;
    education: Education[];
    toolsTitle: string;
    tools: ToolGroup[];
    cvButton: string;
    cvHint: string;
  };
  footer: {
    sign: string;
    text: string;
    or: string;
    fine: string;
  };
  print: {
    profileTitle: string;
    profile: string;
    /** viñetas del trabajo actual en el CV impreso */
    currentJob: string[];
    expTitle: string;
    projectsTitle: string;
    eduTitle: string;
    toolsTitle: string;
  };
  terminal: {
    boot: string[];
    helpHead: string;
    help: [string, string][];
    helpFoot: string;
    whoami: string[];
    projectsFoot: string;
    cvFoot: string;
    hobbies: string[];
    stackHead: string;
    neofetch: [string, string][];
    links: string[];
    langOk: (l: Lang) => string;
    langUsage: string;
    unknown: (c: string) => string;
    sudo: string[];
    monster: string[];
    meow: string[];
    hl2: string[];
    secret: string;
    suggestions: string;
  };
  secret: {
    title: string;
    close: string;
    tabs: { donut: string; cat: string; roach: string };
    hint: string;
    loading: string;
    error: string;
  };
}

const MONSTER_ART = ['   .-----.', '  |=======|', '  |  |||  |', '  |   M   |', '  |=======|', "   '-----'"];
const LAMBDA_ART = ['   __', '     \\', '     /\\', '    /  \\', '   /    \\_'];
const MEOW_ART = ['  /\\_/\\     /\\_/\\', ' ( o.o )   ( -.- )', '  > ^ <     > ^ <'];

const es: Content = {
  meta: {
    title: 'Luis — lcespedes.dev',
    description:
      'Hola, soy Luis. Desarrollador de software en Chile; trabajo con agentes de IA.',
  },
  ui: {
    skip: 'Saltar al contenido',
    navLabel: 'Secciones',
    nav: {
      estosDias: 'Estos días',
      cosas: 'Cosas',
      cosasMore: ' hechas',
      fuera: 'Fuera de horario',
      trayectoria: 'Trayectoria',
    },
    langLabel: 'Idioma',
  },
  hero: {
    hi: ['Hola,', 'soy Luis.'],
    sub: ['Desarrollador de software.', 'Trabajo con agentes de IA.'],
    lede:
      'Vengo del backend, con varios años de Java y Spring. Hoy me dedico a los agentes de IA: los diseño, los conecto con otros sistemas y reviso cómo responden.',
    tag: 'Desde Chile, trabajando remoto',
  },
  term: {
    label: 'Terminal',
    screenLabel: 'Salida de la terminal',
    inputLabel: 'Escribe un comando',
    chipsLabel: 'Prueba:',
    hint: '↑ ↓ recorren lo escrito, Tab completa y «lang en» cambia el idioma del sitio.',
  },
  now: {
    title: 'Estos días',
    updated: 'actualizado: diciembre 2026',
    sticky: 'Hoy le enseñé a un agente a no sentar a nadie en la salida de emergencia con un perro en brazos.',
    where: 'En **NTT DATA**, para **LATAM Airlines**. Remoto, desde 2025.',
    items: [
      'Desarrollo **agentes de IA** para atención de clientes por voz y chat: un orquestador con sub-agentes especialistas, como el de viajes con mascotas o el de selección de asientos.',
      'Escribo las **APIs y Lambdas** que ejecutan las acciones de los agentes, integradas con los sistemas de reservas.',
      'Paso el día con **Claude Code** y flujos multi-agente.',
    ],
  },
  help: {
    title: 'En qué puedo ayudar',
    lede: 'Todo esto ya lo hice en algún proyecto de los de más abajo.',
    items: [
      {
        title: 'Agentes de IA que hacen cosas',
        text: 'Consultan datos, proponen cambios y esperan a que una persona confirme antes de tocar algo importante. Con permisos, límites de uso y registro de lo que hicieron.',
      },
      {
        title: 'Sistemas de gestión a medida',
        text: 'Cobros, documentos, permisos por perfil y un portal para los clientes. Sirven para reemplazar la planilla que ya no da más.',
      },
      {
        title: 'Apps móviles',
        text: 'Desde la base de datos hasta la ficha en Google Play, y que sigan funcionando cuando no hay señal.',
      },
      {
        title: 'Migrar sistemas antiguos',
        text: 'Juntar datos de varios sistemas en uno solo, dejando registrada cada corrección y sin seguir si algo no cuadra.',
      },
      {
        title: 'Integraciones y despliegue',
        text: 'APIs REST y SOAP, Docker, la nube o un servidor propio, con pruebas automáticas y respaldos cifrados.',
      },
    ],
  },
  made: {
    title: 'Cosas que he hecho',
    lede: 'Algunas son trabajo, otras son por gusto.',
    uses: 'con',
    and: 'y',
    projects: [
      {
        id: 'agentes',
        title: 'Agentes de IA para una aerolínea',
        where: 'trabajo · NTT DATA / LATAM',
        text: 'Agentes que atienden a pasajeros por voz y chat: un orquestador que deriva a especialistas y puede hacer cambios en las reservas.',
        tech: 'Bedrock Agents, AgentCore, Claude, Lambda',
      },
      {
        id: 'crm',
        title: 'Gestión para un estudio contable',
        where: 'proyecto aparte',
        text: 'El sistema con el que se manejan clientes, cobros y documentos, con un asistente de Claude que ejecuta las acciones solo cuando alguien las confirma.',
        points: [
          'El asistente tiene 48 herramientas propias, y cada una respeta los permisos de quien pregunta.',
          'Lee formularios tributarios en PDF y avisa si algo no calza.',
          'Guarda los documentos cifrados, con copias que se revisan cada noche.',
          'Reemplazó a dos sistemas antiguos, con una migración que se puede repetir y comprobar.',
          'Tiene más de 1.700 pruebas automáticas.',
          'También trabajé en su sitio web, en Angular: versión móvil, contacto por WhatsApp y publicación automática.',
        ],
        tech: 'Laravel, Vue, Claude, Python, Docker',
      },
      {
        id: 'observabilidad',
        title: 'Observabilidad de agentes',
        where: 'trabajo',
        text: 'Evaluación, regresión y monitoreo de conversaciones: saber qué hizo un agente y por qué. La app de escritorio la estoy pasando a Rust.',
        tech: 'Rust, Tauri, Vue, BigQuery',
      },
      {
        id: 'monster',
        title: 'Monster Counter',
        where: 'propio',
        text: 'Una app Android para registrar y coleccionar latas de Monster. Está en Google Play; la comunidad pide sabores nuevos y yo los agrego.',
        points: [
          'Funciona sin conexión y se sincroniza después.',
          'Tiene un widget para anotar una lata sin abrir la app.',
          'Trae una comunidad con fotos, comentarios, ranking y moderación.',
          'Está en 12 idiomas y va en unas 50 versiones.',
        ],
        tech: 'Expo, React Native, Supabase, SQLite, Cloudflare R2',
        link: { href: LINKS.monsterCounter, label: 'Ver en Google Play' },
      },
      {
        id: 'mcp',
        title: 'Servidores MCP',
        where: 'trabajo y propio',
        text: 'Herramientas que les dan a los agentes acceso a datos y sistemas.',
        tech: 'TypeScript, Rust, Python',
      },
      {
        id: 'encendido',
        title: 'Encendido remoto de equipos',
        where: 'proyecto aparte',
        text: 'Una app web para prender computadores a distancia y ver cuáles están encendidos. Cada persona ve solo los suyos.',
        tech: 'Python, Flask, Vue',
      },
      {
        id: 'mascotas',
        title: 'Reservas para una peluquería de mascotas',
        where: 'proyecto aparte',
        text: 'Agenda con cupos para un servicio a domicilio, con vistas distintas para clientes, empleados y administración.',
        tech: 'NestJS, Ionic, Angular, PostgreSQL',
      },
      {
        id: 'video',
        title: 'Streaming de video',
        where: 'prueba de concepto',
        text: 'Un servidor que convierte películas mientras las transmite, usando la tarjeta de video si hay una, y que arma solo su catálogo.',
        tech: 'Java, Spring Boot, FFmpeg',
      },
      {
        id: 'sitio',
        title: 'Este sitio',
        where: 'propio',
        text: 'La terminal, la habitación y la moto en 3D, que se genera por código, sin archivo de modelo. Lo hice trabajando con Claude Code.',
        printText: 'Sitio personal bilingüe, con una terminal interactiva y una moto en 3D generada por código. Hecho con Claude Code.',
        tech: 'React, TypeScript, three.js',
      },
      {
        id: 'addons',
        title: 'Addons de World of Warcraft',
        where: 'hobby',
        text: 'Pequeñas mejoras a la interfaz del juego cuando algo me molesta.',
        printText: 'Pequeñas mejoras a la interfaz del juego.',
        tech: 'Lua',
      },
    ],
  },
  off: {
    title: 'Fuera de horario',
    lede: 'Toca lo que quieras. Hasta la lámpara.',
    items: {
      cats: { title: 'Mañosa y Popy', text: 'Mis dos gatas. Mañosa tiene 17 años y Popy 9; ellas mandan en la casa.' },
      moto: { title: 'Moto', text: 'Ando en una MRC 300 roja, una enduro con maletas.' },
      monster: { title: 'Monster', text: 'Colecciono las latas.' },
      tape: { title: 'En rotación', text: 'YMO «Technopolis», Telan Devik, synthwave y chiptune.' },
      linux: { title: 'Linux', text: 'Uso CachyOS como sistema principal.' },
      games: { title: 'Juegos', text: 'Half-Life 2 es mi favorito indiscutible. Lo demás va rotando.' },
    },
    objects: {
      moto: 'Moto, en la ventana',
      manosa: 'Mañosa, en la ventana',
      popy: 'Popy, durmiendo',
      monster: 'Latas de Monster',
      tape: 'Casete',
      linux: 'Monitor con CachyOS',
      games: 'Juegos',
      lamp: 'Lámpara',
    },
    games: [
      { name: 'Half-Life 2', note: 'el favorito', fav: true },
      { name: 'World of Warcraft', note: 'con addons en Lua' },
      { name: 'League of Legends' },
      { name: 'Counter-Strike 2' },
      { name: 'Killing Floor 1 y 2' },
      { name: 'Warframe' },
    ],
    tally: 'perdí la cuenta',
    next: 'Siguiente',
    monitor: 'sistema principal',
    cassette: {
      side: 'lado A',
      play: 'Darle play',
      pause: 'Pausa',
      playing: 'Sonando',
      paused: 'En pausa',
      tracklist: 'Lista de pistas',
    },
    album: { photos: 'fotos', of: 'de', prev: 'Foto anterior', next: 'Foto siguiente', close: 'Cerrar' },
    moto3d: {
      open: 'Ver en detalle',
      title: 'La MRC 300 en 3D',
      hint: 'Arrastra para girarla',
      ride: 'Andar',
      stop: 'Parar',
      apart: 'Desarmar',
      together: 'Armar',
      loading: 'Armando la moto…',
      ready: 'Moto lista',
      error: 'No se pudo cargar la moto en 3D.',
    },
    captions: {
      'las-dos': 'Mañosa adelante, Popy atrás',
      'manosa-macetero': 'Mañosa en un macetero',
      'manosa-cocina': 'Mañosa en la cocina',
      'manosa-estufa': 'Mañosa frente a la estufa',
      'manosa-notebook': 'Mañosa durmiendo junto al notebook',
      'manosa-mouse': 'Mañosa en el mousepad, con una Monster al lado',
      'manosa-techo': 'Mañosa en el techo',
      'manosa-cerca': 'Mañosa de cerca',
      'popy-moto': 'Popy en el asiento de la moto',
      'popy-notebook': 'Popy durmiendo sobre el notebook',
      'popy-techo': 'Popy en el techo',
      'popy-macetero': 'Popy en un macetero',
      'moto-nieve': 'La MRC 300 en la cordillera',
      'monster-moto': 'Una Monster frente a la MRC 300',
      'monster-nieve': 'Una Monster en la nieve',
    },
  },
  cv: {
    title: 'Trayectoria',
    lede: 'La versión corta. Si necesitas el CV completo, está el botón.',
    detail: 'El detalle está en',
    jobs: [
      {
        period: '2025 → hoy',
        company: 'NTT DATA',
        client: 'cliente: LATAM Airlines',
        role: 'Software Engineer, IA y Cloud',
        current: true,
      },
      {
        period: '2023 → 2025',
        company: 'Valposystems',
        role: 'Full Stack Developer',
        work: 'Spring Boot, Apache Camel y Angular; integraciones SOAP para un sistema de gestión de riesgos en salud.',
      },
      {
        period: '2022',
        company: 'Gas Maule',
        role: 'Full Stack, móvil y cloud',
        work: 'Me encargué de mantener su nube en Huawei Cloud, su CRM de ventas y su app móvil de pedidos. Laravel, Flutter y Android.',
      },
      {
        period: '2021 → 2022',
        company: 'Grupo Firma',
        role: 'Full Stack y líder de equipo',
        work: 'Lideré un equipo de cuatro en un sistema de RR. HH., alternativa a Nubox: empleados, documentos, liquidaciones, finiquitos y equipamiento. Hice los contratos y anexos en PDF y la carga automática de la UF y el dólar. Node y Angular, con despliegue en una máquina virtual por SSH y PM2.',
      },
      {
        period: '2018 → 2021',
        company: 'Varias empresas',
        role: 'Soporte TI',
        work: 'Soporte a usuarios, redes y mantenimiento de equipos.',
      },
    ],
    eduTitle: 'Formación',
    education: [
      { title: 'Microsoft Certified: Azure AI Fundamentals', place: 'Examen AI-901, noviembre de 2026', href: LINKS.azureAi },
      { title: 'Ingeniería en Ejecución Informática', place: 'Universidad Católica del Maule, egresado' },
      { title: 'Analista Programador', place: 'CFT San Agustín' },
    ],
    toolsTitle: 'Herramientas',
    tools: [
      {
        name: 'IA y agentes',
        highlight: true,
        items: [
          'Amazon Bedrock Agents',
          'Bedrock AgentCore',
          'Claude (Anthropic)',
          'LiteLLM',
          'MCP',
          'Claude Code',
          'Evaluación de agentes',
          'Prompt engineering',
        ],
      },
      { name: 'Lenguajes', items: ['Java', 'TypeScript', 'Python', 'Rust', 'SQL', 'PHP'] },
      { name: 'Backend', items: ['Spring Boot', 'Node.js', 'NestJS', 'FastAPI', 'Flask', 'Laravel', 'REST/OpenAPI', 'SOAP'] },
      { name: 'Frontend y apps', items: ['Vue 3', 'React', 'Angular', 'Ionic', 'Expo/React Native', 'Flutter', 'Tauri', 'three.js'] },
      {
        name: 'Cloud y datos',
        items: [
          'AWS Lambda',
          'DynamoDB',
          'S3',
          'ECS Fargate',
          'CloudWatch',
          'GKE',
          'Huawei Cloud',
          'BigQuery',
          'PostgreSQL',
          'MySQL',
          'SQL Server',
          'SQLite',
          'Supabase',
          'Cloudflare R2',
        ],
      },
      { name: 'Infra y pruebas', items: ['Docker', 'Kubernetes', 'GitHub Actions', 'Jenkins', 'Linux', 'PM2', 'Git', 'Pest', 'Maestro'] },
    ],
    cvButton: 'Imprimir o guardar en PDF',
    cvHint: 'Se abre el diálogo de impresión.',
  },
  footer: {
    sign: 'Gracias por pasar.',
    text: '¿Preguntas o ideas? Escríbeme por',
    or: 'o',
    fine: 'Hecho por Luis, en Chile.',
  },
  print: {
    profileTitle: 'Perfil',
    profile:
      'Desarrollador de software en Chile. Vengo del backend, con varios años de Java y Spring; hoy trabajo con agentes de IA: los diseño, los conecto con otros sistemas y los evalúo.',
    currentJob: [
      'Agentes de IA para atención de clientes por voz y chat: un orquestador con sub-agentes especialistas (viajes con mascotas, selección de asientos) que puede hacer cambios en las reservas.',
      'APIs y Lambdas que ejecutan las acciones de los agentes, integradas con los sistemas de reservas.',
      'Evaluación y observabilidad: pruebas y regresión, auditoría y categorización de conversaciones con LLM, trazas y costos de tokens.',
      'Herramientas internas y servidores MCP; trabajo con Claude Code y flujos multi-agente.',
    ],
    expTitle: 'Experiencia',
    projectsTitle: 'Proyectos',
    eduTitle: 'Formación',
    toolsTitle: 'Herramientas',
  },
  terminal: {
    boot: ['Terminal de Luis. Escribe help para ver qué hay.'],
    helpHead: 'Comandos:',
    help: [
      ['whoami', 'quién soy, en corto'],
      ['now', 'en qué estoy estos días'],
      ['skills', 'en qué puedo ayudar'],
      ['projects', 'cosas que he hecho (alias: ls)'],
      ['cv', 'trayectoria resumida'],
      ['hobbies', 'fuera de horario'],
      ['stack', 'herramientas'],
      ['neofetch', 'datos del sistema'],
      ['links', 'dónde encontrarme'],
      ['lang es|en', 'cambia el idioma del sitio'],
      ['clear', 'limpia la pantalla (Ctrl+L)'],
    ],
    helpFoot: 'Hay un par de comandos más. Uno tiene que ver con la repisa.',
    whoami: [
      'Luis. Desarrollador de software, en Chile.',
      'Trabajo con agentes de IA.',
      'Vengo del backend: Java y Spring.',
      'Hoy: NTT DATA, para LATAM Airlines.',
    ],
    projectsFoot: `Más código en ${LINKS.githubLabel}`,
    cvFoot: 'Detalle en la sección Trayectoria.',
    hobbies: [
      'Moto ......... MRC 300',
      'Gatas ........ Mañosa (17) y Popy (9)',
      'Sistema ...... CachyOS',
      'Monster ...... colecciono las latas (perdí la cuenta)',
      'Música ....... YMO «Technopolis», Telan Devik, synthwave',
      'Juegos ....... Half-Life 2 (favorito), WoW, LoL, CS2, Killing Floor 1 y 2, Warframe',
    ],
    stackHead: 'Herramientas:',
    neofetch: [
      ['Rol', 'Software Engineer'],
      ['Foco', 'Agentes de IA'],
      ['Ahora', 'NTT DATA · LATAM'],
      ['Stack', 'Java, TS, Python, Rust'],
      ['Cloud', 'AWS, GCP'],
      ['Uptime', 'desde 2018'],
      ['Base', 'Chile, remoto'],
    ],
    links: [`GitHub    ${LINKS.githubLabel}`, `LinkedIn  ${LINKS.linkedinLabel}`],
    langOk: (l) => (l === 'es' ? 'Idioma: español.' : 'Idioma: inglés.'),
    langUsage: 'Uso: lang es | lang en',
    unknown: (c) => `No conozco «${c}». Prueba con help.`,
    sudo: ['sudo: permiso denegado.', 'Buen intento.'],
    monster: [...MONSTER_ART, 'tssst. +1 a la colección.', '¿Cuántas van? Perdí la cuenta.'],
    meow: [...MEOW_ART, 'Mañosa (17): miau.', 'Popy (9): miau.'],
    hl2: [...LAMBDA_ART, 'Despierte, señor Freeman. Despierte y mire a su alrededor.'],
    secret: 'Encontraste algo que no estaba en el menú…',
    suggestions: 'Opciones:',
  },
  secret: {
    title: 'secreto',
    close: 'Cerrar',
    tabs: { donut: 'dona', cat: 'gato', roach: 'cucaracha' },
    hint: 'Arrastra para girarla. Esc para cerrar.',
    loading: 'cargando…',
    error: 'No se pudo mostrar el modelo 3D en este navegador.',
  },
};

const en: Content = {
  meta: {
    title: 'Luis — lcespedes.dev',
    description: "Hi, I'm Luis. Software developer in Chile; I work with AI agents.",
  },
  ui: {
    skip: 'Skip to content',
    navLabel: 'Sections',
    nav: {
      estosDias: 'These days',
      cosas: 'Things',
      cosasMore: " I've made",
      fuera: 'Off hours',
      trayectoria: 'Career',
    },
    langLabel: 'Language',
  },
  hero: {
    hi: ['Hi,', "I'm Luis."],
    sub: ['Software developer.', 'I work with AI agents.'],
    lede:
      'I come from backend, with several years of Java and Spring. These days I work on AI agents: I design them, connect them to other systems and review how they respond.',
    tag: 'From Chile, working remotely',
  },
  term: {
    label: 'Terminal',
    screenLabel: 'Terminal output',
    inputLabel: 'Type a command',
    chipsLabel: 'Try:',
    hint: '↑ ↓ walk through what you typed, Tab completes, and "lang es" switches the site\'s language.',
  },
  now: {
    title: 'These days',
    updated: 'updated: December 2026',
    sticky: 'Today I taught an agent not to seat anyone in the emergency exit row with a dog on their lap.',
    where: 'At **NTT DATA**, for **LATAM Airlines**. Remote, since 2025.',
    items: [
      'I develop **AI agents** for customer service over voice and chat: an orchestrator with specialist sub-agents, like the one for traveling with pets or the one for seat selection.',
      "I write the **APIs and Lambdas** that carry out the agents' actions, integrated with the booking systems.",
      'I spend the day in **Claude Code** and multi-agent workflows.',
    ],
  },
  help: {
    title: 'What I can help with',
    lede: "I've already done all of this in one of the projects further down.",
    items: [
      {
        title: 'AI agents that get things done',
        text: 'They look things up, propose changes and wait for a person to confirm before touching anything important. With permissions, usage limits and a record of what they did.',
      },
      {
        title: 'Custom management systems',
        text: 'Billing, documents, role-based permissions and a customer portal. Good for replacing the spreadsheet that has outgrown itself.',
      },
      {
        title: 'Mobile apps',
        text: 'From the database to the Google Play listing, and still working when there is no signal.',
      },
      {
        title: 'Moving off old systems',
        text: "Bringing data from several systems into one, recording every correction and stopping if something doesn't add up.",
      },
      {
        title: 'Integrations and deployment',
        text: 'REST and SOAP APIs, Docker, the cloud or your own server, with automated tests and encrypted backups.',
      },
    ],
  },
  made: {
    title: "Things I've made",
    lede: 'Some are work, some are for fun.',
    uses: 'with',
    and: 'and',
    projects: [
      {
        id: 'agentes',
        title: 'AI agents for an airline',
        where: 'work · NTT DATA / LATAM',
        text: 'Agents that help passengers over voice and chat: an orchestrator that hands off to specialists and can make changes to bookings.',
        tech: 'Bedrock Agents, AgentCore, Claude, Lambda',
      },
      {
        id: 'crm',
        title: 'Back office for an accounting firm',
        where: 'side project',
        text: 'The system that handles clients, billing and documents, with a Claude assistant that only carries out actions once someone confirms them.',
        points: [
          'The assistant has 48 tools of its own, and each one respects the permissions of whoever is asking.',
          "It reads tax forms in PDF and flags anything that doesn't match.",
          'It stores documents encrypted, with copies that are checked every night.',
          'It replaced two older systems, with a migration that can be repeated and verified.',
          'It has more than 1,700 automated tests.',
          'I also worked on their website, in Angular: mobile version, WhatsApp contact and automatic publishing.',
        ],
        tech: 'Laravel, Vue, Claude, Python, Docker',
      },
      {
        id: 'observabilidad',
        title: 'Agent observability',
        where: 'work',
        text: "Evaluation, regression and conversation monitoring: knowing what an agent did and why. I'm porting the desktop app to Rust.",
        tech: 'Rust, Tauri, Vue, BigQuery',
      },
      {
        id: 'monster',
        title: 'Monster Counter',
        where: 'my own',
        text: "An Android app to log and collect Monster cans. It's on Google Play; the community asks for new flavors and I add them.",
        points: [
          'It works offline and syncs later.',
          'It has a widget to log a can without opening the app.',
          'It includes a community with photos, comments, a ranking and moderation.',
          "It's in 12 languages and has had around 50 versions.",
        ],
        tech: 'Expo, React Native, Supabase, SQLite, Cloudflare R2',
        link: { href: LINKS.monsterCounter, label: 'Get it on Google Play' },
      },
      {
        id: 'mcp',
        title: 'MCP servers',
        where: 'work and my own',
        text: 'Tools that give agents access to data and systems.',
        tech: 'TypeScript, Rust, Python',
      },
      {
        id: 'encendido',
        title: 'Remote power-on for computers',
        where: 'side project',
        text: 'A web app to turn computers on from afar and see which ones are running. Each person only sees their own.',
        tech: 'Python, Flask, Vue',
      },
      {
        id: 'mascotas',
        title: 'Bookings for a pet groomer',
        where: 'side project',
        text: 'A calendar with time slots for an at-home service, with separate views for customers, staff and admins.',
        tech: 'NestJS, Ionic, Angular, PostgreSQL',
      },
      {
        id: 'video',
        title: 'Video streaming',
        where: 'proof of concept',
        text: 'A server that converts movies while it streams them, using the graphics card if there is one, and builds its own catalog.',
        tech: 'Java, Spring Boot, FFmpeg',
      },
      {
        id: 'sitio',
        title: 'This site',
        where: 'my own',
        text: 'The terminal, the room and the 3D motorcycle, which is generated by code, with no model file. I made it working with Claude Code.',
        printText: 'Bilingual personal site, with an interactive terminal and a 3D motorcycle generated by code. Made with Claude Code.',
        tech: 'React, TypeScript, three.js',
      },
      {
        id: 'addons',
        title: 'World of Warcraft addons',
        where: 'hobby',
        text: 'Small improvements to the game UI whenever something bugs me.',
        printText: 'Small improvements to the game UI.',
        tech: 'Lua',
      },
    ],
  },
  off: {
    title: 'Off hours',
    lede: 'Touch whatever you like. Even the lamp.',
    items: {
      cats: { title: 'Mañosa & Popy', text: 'My two cats. Mañosa is 17 and Popy is 9; they run the house.' },
      moto: { title: 'Motorcycle', text: 'I ride a red MRC 300, an enduro with side cases.' },
      monster: { title: 'Monster', text: 'I collect the cans.' },
      tape: { title: 'On rotation', text: 'YMO "Technopolis", Telan Devik, synthwave and chiptune.' },
      linux: { title: 'Linux', text: 'I use CachyOS as my main system.' },
      games: { title: 'Games', text: 'Half-Life 2 is my undisputed favorite. The rest rotates.' },
    },
    objects: {
      moto: 'Motorcycle, outside the window',
      manosa: 'Mañosa, on the window sill',
      popy: 'Popy, asleep',
      monster: 'Monster cans',
      tape: 'Cassette',
      linux: 'Monitor running CachyOS',
      games: 'Games',
      lamp: 'Lamp',
    },
    games: [
      { name: 'Half-Life 2', note: 'the favorite', fav: true },
      { name: 'World of Warcraft', note: 'with Lua addons' },
      { name: 'League of Legends' },
      { name: 'Counter-Strike 2' },
      { name: 'Killing Floor 1 and 2' },
      { name: 'Warframe' },
    ],
    tally: 'lost count',
    next: 'Next',
    monitor: 'main system',
    cassette: {
      side: 'side A',
      play: 'Press play',
      pause: 'Pause',
      playing: 'Playing',
      paused: 'Paused',
      tracklist: 'Track list',
    },
    album: { photos: 'photos', of: 'of', prev: 'Previous photo', next: 'Next photo', close: 'Close' },
    moto3d: {
      open: 'See it up close',
      title: 'The MRC 300 in 3D',
      hint: 'Drag to turn it',
      ride: 'Ride',
      stop: 'Stop',
      apart: 'Take apart',
      together: 'Put together',
      loading: 'Putting the bike together…',
      ready: 'Bike ready',
      error: 'The 3D motorcycle could not be loaded.',
    },
    captions: {
      'las-dos': 'Mañosa in front, Popy behind',
      'manosa-macetero': 'Mañosa in a flowerpot',
      'manosa-cocina': 'Mañosa in the kitchen',
      'manosa-estufa': 'Mañosa by the wood stove',
      'manosa-notebook': 'Mañosa asleep next to the laptop',
      'manosa-mouse': 'Mañosa on the mouse pad, next to a Monster',
      'manosa-techo': 'Mañosa on the roof',
      'manosa-cerca': 'Mañosa up close',
      'popy-moto': 'Popy on the motorcycle seat',
      'popy-notebook': 'Popy asleep on the laptop',
      'popy-techo': 'Popy on the roof',
      'popy-macetero': 'Popy in a flowerpot',
      'moto-nieve': 'The MRC 300 up in the Andes',
      'monster-moto': 'A Monster in front of the MRC 300',
      'monster-nieve': 'A Monster in the snow',
    },
  },
  cv: {
    title: 'Career',
    lede: 'The short version. If you need the full CV, there is a button for that.',
    detail: 'More in',
    jobs: [
      {
        period: '2025 → today',
        company: 'NTT DATA',
        client: 'client: LATAM Airlines',
        role: 'Software Engineer, AI and Cloud',
        current: true,
      },
      {
        period: '2023 → 2025',
        company: 'Valposystems',
        role: 'Full Stack Developer',
        work: 'Spring Boot, Apache Camel and Angular; SOAP integrations for a health-risk management system.',
      },
      {
        period: '2022',
        company: 'Gas Maule',
        role: 'Full Stack, mobile and cloud',
        work: 'I was in charge of maintaining their Huawei Cloud setup, their sales CRM and their mobile ordering app. Laravel, Flutter and Android.',
      },
      {
        period: '2021 → 2022',
        company: 'Grupo Firma',
        role: 'Full Stack and team lead',
        work: 'Led a team of four on an HR system, an alternative to Nubox (Chilean payroll software): staff, documents, payslips, severance and equipment. I built the PDF contracts and addenda and the automatic UF and dollar updates. Node and Angular, deployed to a virtual machine over SSH with PM2.',
      },
      {
        period: '2018 → 2021',
        company: 'Various companies',
        role: 'IT support',
        work: 'User support, networking and hardware maintenance.',
      },
    ],
    eduTitle: 'Education',
    education: [
      { title: 'Microsoft Certified: Azure AI Fundamentals', place: 'Exam AI-901, November 2026', href: LINKS.azureAi },
      {
        title: 'Computer Engineering (Ingeniería en Ejecución Informática)',
        place: 'Universidad Católica del Maule, coursework completed',
      },
      { title: 'Programmer Analyst', place: 'CFT San Agustín' },
    ],
    toolsTitle: 'Tools',
    tools: [
      {
        name: 'AI and agents',
        highlight: true,
        items: [
          'Amazon Bedrock Agents',
          'Bedrock AgentCore',
          'Claude (Anthropic)',
          'LiteLLM',
          'MCP',
          'Claude Code',
          'Agent evaluation',
          'Prompt engineering',
        ],
      },
      { name: 'Languages', items: ['Java', 'TypeScript', 'Python', 'Rust', 'SQL', 'PHP'] },
      { name: 'Backend', items: ['Spring Boot', 'Node.js', 'NestJS', 'FastAPI', 'Flask', 'Laravel', 'REST/OpenAPI', 'SOAP'] },
      { name: 'Frontend and apps', items: ['Vue 3', 'React', 'Angular', 'Ionic', 'Expo/React Native', 'Flutter', 'Tauri', 'three.js'] },
      {
        name: 'Cloud and data',
        items: [
          'AWS Lambda',
          'DynamoDB',
          'S3',
          'ECS Fargate',
          'CloudWatch',
          'GKE',
          'Huawei Cloud',
          'BigQuery',
          'PostgreSQL',
          'MySQL',
          'SQL Server',
          'SQLite',
          'Supabase',
          'Cloudflare R2',
        ],
      },
      { name: 'Infra and testing', items: ['Docker', 'Kubernetes', 'GitHub Actions', 'Jenkins', 'Linux', 'PM2', 'Git', 'Pest', 'Maestro'] },
    ],
    cvButton: 'Print or save as PDF',
    cvHint: 'This opens the print dialog.',
  },
  footer: {
    sign: 'Thanks for stopping by.',
    text: 'Questions or ideas? Reach me on',
    or: 'or',
    fine: 'Made by Luis, in Chile.',
  },
  print: {
    profileTitle: 'Profile',
    profile:
      'Software developer in Chile. I come from backend, with several years of Java and Spring; today I work with AI agents: I design them, connect them to other systems and evaluate them.',
    currentJob: [
      'AI agents for customer service over voice and chat: an orchestrator with specialist sub-agents (traveling with pets, seat selection) that can make changes to bookings.',
      "APIs and Lambdas that carry out the agents' actions, integrated with the booking systems.",
      'Evaluation and observability: testing and regression, LLM-based auditing and categorization of conversations, traces and token costs.',
      'Internal tools and MCP servers; I work with Claude Code and multi-agent workflows.',
    ],
    expTitle: 'Experience',
    projectsTitle: 'Projects',
    eduTitle: 'Education',
    toolsTitle: 'Tools',
  },
  terminal: {
    boot: ["Luis's terminal. Type help to see what's here."],
    helpHead: 'Commands:',
    help: [
      ['whoami', 'who I am, briefly'],
      ['now', "what I'm up to these days"],
      ['skills', 'what I can help with'],
      ['projects', "things I've made (alias: ls)"],
      ['cv', 'career, short version'],
      ['hobbies', 'off hours'],
      ['stack', 'tools'],
      ['neofetch', 'system info'],
      ['links', 'where to find me'],
      ['lang es|en', "switch the site's language"],
      ['clear', 'clear the screen (Ctrl+L)'],
    ],
    helpFoot: "There are a couple more commands. One has to do with the shelf.",
    whoami: [
      'Luis. Software developer, in Chile.',
      'I work with AI agents.',
      'I come from backend: Java and Spring.',
      'Now: NTT DATA, for LATAM Airlines.',
    ],
    projectsFoot: `More code at ${LINKS.githubLabel}`,
    cvFoot: 'Details in the Career section.',
    hobbies: [
      'Motorcycle ... MRC 300',
      'Cats ......... Mañosa (17) and Popy (9)',
      'System ....... CachyOS',
      'Monster ...... I collect the cans (lost count)',
      'Music ........ YMO "Technopolis", Telan Devik, synthwave',
      'Games ........ Half-Life 2 (favorite), WoW, LoL, CS2, Killing Floor 1 and 2, Warframe',
    ],
    stackHead: 'Tools:',
    neofetch: [
      ['Role', 'Software Engineer'],
      ['Focus', 'AI agents'],
      ['Now', 'NTT DATA · LATAM'],
      ['Stack', 'Java, TS, Python, Rust'],
      ['Cloud', 'AWS, GCP'],
      ['Uptime', 'since 2018'],
      ['Base', 'Chile, remote'],
    ],
    links: [`GitHub    ${LINKS.githubLabel}`, `LinkedIn  ${LINKS.linkedinLabel}`],
    langOk: (l) => (l === 'es' ? 'Language: Spanish.' : 'Language: English.'),
    langUsage: 'Usage: lang es | lang en',
    unknown: (c) => `I don't know "${c}". Try help.`,
    sudo: ['sudo: permission denied.', 'Nice try.'],
    monster: [...MONSTER_ART, 'tssst. +1 to the collection.', 'How many now? Lost count.'],
    meow: [...MEOW_ART, 'Mañosa (17): meow.', 'Popy (9): meow.'],
    hl2: [...LAMBDA_ART, 'Rise and shine, Mr. Freeman. Rise and... shine.'],
    secret: 'You found something that was not on the menu…',
    suggestions: 'Options:',
  },
  secret: {
    title: 'secret',
    close: 'Close',
    tabs: { donut: 'donut', cat: 'cat', roach: 'cockroach' },
    hint: 'Drag to spin it. Esc to close.',
    loading: 'loading…',
    error: 'The 3D model could not be shown in this browser.',
  },
};

export const content: Record<Lang, Content> = { es, en };
