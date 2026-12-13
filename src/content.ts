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

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

/* ---------- datos que no cambian con el idioma ---------- */
export const LINKS = {
  github: 'https://github.com/lxluxo23',
  githubLabel: 'github.com/lxluxo23',
  linkedin: 'https://www.linkedin.com/in/lcespedessep',
  linkedinLabel: 'linkedin.com/in/lcespedessep',
  site: 'lcespedes.dev',
  // No encontré el link directo de la ficha; esta búsqueda llega a la app.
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
  link?: { href: string; label: string };
  can?: boolean;
}

export interface Job {
  period: string;
  company: string;
  client?: string;
  role: string;
  work: string;
  current?: boolean;
}

export interface Education {
  title: string;
  place: string;
}

export interface ToolGroup {
  name: string;
  items: string[];
  highlight?: boolean;
}

export type OffIcon = 'moto' | 'cats' | 'linux' | 'games';

export interface OffItem {
  id: 'moto' | 'cats' | 'linux' | 'monster' | 'games';
  icon?: OffIcon;
  title: string;
  text: string;
  note?: string;
  /** games list; the `fav` one gets the lambda */
  games?: { name: string; note?: string; fav?: boolean }[];
}

export interface Content {
  meta: { title: string; description: string };
  ui: {
    skip: string;
    navLabel: string;
    nav: { estosDias: string; cosas: string; fuera: string; trayectoria: string };
    langLabel: string;
  };
  hero: {
    hi: string;
    sub: string;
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
    side: string;
  };
  made: {
    title: string;
    lede: string;
    uses: string;
    projects: Project[];
  };
  off: {
    title: string;
    lede: string;
    items: OffItem[];
    tally: string;
    cassette: {
      title: string;
      side: string;
      text: string;
      play: string;
      pause: string;
      prev: string;
      next: string;
      playing: string;
      paused: string;
      tracklist: string;
    };
  };
  cv: {
    title: string;
    lede: string;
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
    fine: string;
  };
  print: {
    profileTitle: string;
    profile: string;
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
  };
}

const MONSTER_ART = ['   .-----.', '  |=======|', '  |  |||  |', '  |   M   |', '  |=======|', "   '-----'"];
const LAMBDA_ART = ['   __', '     \\', '     /\\', '    /  \\', '   /    \\_'];
const MEOW_ART = ['  /\\_/\\     /\\_/\\', ' ( o.o )   ( -.- )', '  > ^ <     > ^ <'];

const es: Content = {
  meta: {
    title: 'Luis — lcespedes.dev',
    description:
      'Hola, soy Luis. Construyo y opero agentes de IA en producción. Backend de corazón, desde Chile.',
  },
  ui: {
    skip: 'Saltar al contenido',
    navLabel: 'Secciones',
    nav: {
      estosDias: 'Estos días',
      cosas: 'Cosas hechas',
      fuera: 'Fuera de horario',
      trayectoria: 'Trayectoria',
    },
    langLabel: 'Idioma',
  },
  hero: {
    hi: 'Hola, soy Luis.',
    sub: 'Construyo y opero agentes de IA en producción.',
    lede:
      'Backend de corazón, con años de Java y Spring encima. Hoy me dedico a los agentes de IA: diseñarlos, conectarlos a sistemas reales y medir que de verdad funcionen.',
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
      'Construyo, despliego y opero **agentes de IA** para atención de clientes por voz y chat: un orquestador con sub-agentes especialistas, como el que resuelve viajes con mascotas o la selección de asientos.',
      'Escribo las **APIs y Lambdas** que ejecutan las acciones de los agentes, integradas con los sistemas de reservas.',
      'Evalúo y observo: baterías de prueba y regresión, auditoría y categorización de conversaciones con LLM, trazas y costos de tokens.',
      'Herramientas internas y servidores **MCP**. Paso el día con **Claude Code** y flujos multi-agente.',
    ],
    side: 'Por las tardes, un CRM para un estudio contable, con **Claude** metido en los procesos.',
  },
  made: {
    title: 'Cosas que he hecho',
    lede: 'Algunas son trabajo, otras son por gusto. Todas tienen a alguien real usándolas.',
    uses: 'Con:',
    projects: [
      {
        id: 'agentes',
        title: 'Agentes de IA en producción',
        where: 'trabajo · NTT DATA / LATAM',
        text: 'Agentes que atienden a pasajeros reales por voz y chat: un orquestador que deriva a especialistas y hace cambios de verdad en las reservas. Lo difícil no es el modelo, son las reglas que hay detrás.',
        tech: 'Bedrock Agents, AgentCore, Claude, Lambda',
      },
      {
        id: 'observabilidad',
        title: 'Observabilidad de agentes',
        where: 'trabajo',
        text: 'Evaluación, regresión y monitoreo de conversaciones: saber qué hizo un agente y por qué. La parte de escritorio la estoy pasando a Rust, la excusa perfecta para aprenderlo bien.',
        tech: 'Rust, Tauri, Vue, BigQuery',
      },
      {
        id: 'crm',
        title: 'Gestión para un estudio contable',
        where: 'proyecto aparte',
        text: 'Un CRM interno con Claude aplicado de verdad: un asistente que ejecuta acciones solo después de que alguien las confirma, manejo de documentos y procesos que antes tomaban una tarde.',
        tech: 'Laravel, Claude API',
      },
      {
        id: 'monster',
        title: 'Monster Counter',
        where: 'propio',
        text: 'Una app Android para registrar y coleccionar latas de Monster. Está en Google Play; la comunidad pide sabores nuevos y yo los agrego.',
        tech: 'Expo, React Native, Supabase',
        link: { href: LINKS.monsterCounter, label: 'Ver en Google Play' },
        can: true,
      },
      {
        id: 'mcp',
        title: 'Servidores MCP',
        where: 'trabajo y propio',
        text: 'Herramientas para que los agentes usen datos reales en vez de adivinar.',
        tech: 'MCP, TypeScript, Rust, Python',
      },
      {
        id: 'addons',
        title: 'Addons de World of Warcraft',
        where: 'hobby',
        text: 'Pequeñas mejoras a la interfaz del juego cuando algo me molesta.',
        tech: 'Lua',
      },
    ],
  },
  off: {
    title: 'Fuera de horario',
    lede: 'Lo que hago cuando no estoy programando.',
    items: [
      { id: 'monster', title: 'Monster', text: 'Colecciono las latas.' },
      {
        id: 'cats',
        icon: 'cats',
        title: 'Mañosa y Popy',
        text: 'Mis dos gatas. Mañosa tiene 17 años y Popy 9; ellas mandan en la casa.',
      },
      { id: 'moto', icon: 'moto', title: 'Moto', text: 'Ando en una MRC 300.' },
      {
        id: 'linux',
        icon: 'linux',
        title: 'Linux',
        text: 'Uso CachyOS como sistema principal.',
      },
      {
        id: 'games',
        icon: 'games',
        title: 'Juegos',
        text: 'Half-Life 2 es mi favorito indiscutible. Lo demás va rotando.',
        games: [
          { name: 'Half-Life 2', note: 'el favorito', fav: true },
          { name: 'World of Warcraft', note: 'con addons en Lua' },
          { name: 'League of Legends' },
          { name: 'Counter-Strike 2' },
          { name: 'Warframe' },
        ],
      },
    ],
    tally: 'perdí la cuenta',
    cassette: {
      title: 'En rotación',
      side: 'lado A, en repetición',
      text: 'YMO «Technopolis», Telan Devik, synthwave y chiptune.',
      play: 'Darle play',
      pause: 'Pausa',
      prev: 'Pista anterior',
      next: 'Pista siguiente',
      playing: 'Sonando',
      paused: 'En pausa',
      tracklist: 'Lista de pistas',
    },
  },
  cv: {
    title: 'Trayectoria',
    lede: 'La versión corta. Si necesitas el CV completo, está el botón.',
    jobs: [
      {
        period: '2025 → hoy',
        company: 'NTT DATA',
        client: 'cliente: LATAM Airlines',
        role: 'Software Engineer, IA y Cloud',
        work: 'Agentes de IA en producción sobre AWS Bedrock, APIs y Lambdas para sus acciones, evaluación y observabilidad.',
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
        role: 'Full Stack y móvil',
        work: 'Laravel, Flutter y Android.',
      },
      {
        period: '2021 → 2022',
        company: 'Grupo Firma',
        role: 'Full Stack',
        work: 'Lideré un equipo de cuatro personas en un sistema de RR. HH. con Node y Angular.',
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
      { name: 'Backend', items: ['Spring Boot', 'Node.js', 'FastAPI', 'Laravel', 'REST/OpenAPI', 'SOAP'] },
      { name: 'Frontend y apps', items: ['Vue 3', 'React', 'Angular', 'Expo/React Native', 'Tauri'] },
      {
        name: 'Cloud y datos',
        items: [
          'AWS Lambda',
          'DynamoDB',
          'S3',
          'ECS Fargate',
          'CloudWatch',
          'GKE',
          'BigQuery',
          'PostgreSQL',
          'MySQL',
          'SQL Server',
        ],
      },
      { name: 'Infra', items: ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Git'] },
    ],
    cvButton: 'Descargar / imprimir CV',
    cvHint: 'Abre el diálogo de impresión; elige «Guardar como PDF» para tener el archivo.',
  },
  footer: {
    sign: 'Gracias por pasar.',
    text: '¿Preguntas o ideas? Escríbeme por GitHub o LinkedIn.',
    fine: 'Hecho por Luis, en Chile.',
  },
  print: {
    profileTitle: 'Perfil',
    profile:
      'Ingeniero de software en Chile. Backend de corazón, con años de Java y Spring; hoy diseño, construyo y opero agentes de IA en producción: los conecto a sistemas reales, los evalúo y mido que funcionen.',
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
      'Luis. Ingeniero de software, en Chile.',
      'Construyo y opero agentes de IA en producción.',
      'Backend de corazón: años de Java y Spring.',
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
      'Juegos ....... Half-Life 2 (favorito), WoW, LoL, CS2, Warframe',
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
  },
};

const en: Content = {
  meta: {
    title: 'Luis — lcespedes.dev',
    description: "Hi, I'm Luis. I build and run AI agents in production. Backend at heart, from Chile.",
  },
  ui: {
    skip: 'Skip to content',
    navLabel: 'Sections',
    nav: {
      estosDias: 'These days',
      cosas: "Things I've made",
      fuera: 'Off hours',
      trayectoria: 'Career',
    },
    langLabel: 'Language',
  },
  hero: {
    hi: "Hi, I'm Luis.",
    sub: 'I build and run AI agents in production.',
    lede:
      'Backend at heart, with years of Java and Spring behind me. These days I work on AI agents: designing them, wiring them into real systems and making sure they actually work.',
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
      'I build, deploy and run **AI agents** for customer service over voice and chat: an orchestrator with specialist sub-agents, like the one that handles traveling with pets or seat selection.',
      "I write the **APIs and Lambdas** that carry out the agents' actions, integrated with the booking systems.",
      'I evaluate and observe: test and regression suites, LLM-based auditing and categorization of conversations, traces and token costs.',
      'Internal tools and **MCP** servers. I spend the day in **Claude Code** and multi-agent workflows.',
    ],
    side: 'In the evenings, a CRM for an accounting firm, with **Claude** woven into the workflow.',
  },
  made: {
    title: "Things I've made",
    lede: 'Some are work, some are for fun. All of them have real people using them.',
    uses: 'With:',
    projects: [
      {
        id: 'agentes',
        title: 'AI agents in production',
        where: 'work · NTT DATA / LATAM',
        text: "Agents that help real passengers over voice and chat: an orchestrator that hands off to specialists and makes real changes to bookings. The hard part isn't the model, it's the rules behind it.",
        tech: 'Bedrock Agents, AgentCore, Claude, Lambda',
      },
      {
        id: 'observabilidad',
        title: 'Agent observability',
        where: 'work',
        text: "Evaluation, regression and conversation monitoring: knowing what an agent did and why. I'm porting the desktop side to Rust, the perfect excuse to learn it properly.",
        tech: 'Rust, Tauri, Vue, BigQuery',
      },
      {
        id: 'crm',
        title: 'Back office for an accounting firm',
        where: 'side project',
        text: 'An internal CRM with Claude put to real use: an assistant that only carries out actions after someone confirms them, document handling, and processes that used to take an afternoon.',
        tech: 'Laravel, Claude API',
      },
      {
        id: 'monster',
        title: 'Monster Counter',
        where: 'my own',
        text: "An Android app to log and collect Monster cans. It's on Google Play; the community asks for new flavors and I add them.",
        tech: 'Expo, React Native, Supabase',
        link: { href: LINKS.monsterCounter, label: 'Get it on Google Play' },
        can: true,
      },
      {
        id: 'mcp',
        title: 'MCP servers',
        where: 'work and my own',
        text: 'Tools so agents work with real data instead of guessing.',
        tech: 'MCP, TypeScript, Rust, Python',
      },
      {
        id: 'addons',
        title: 'World of Warcraft addons',
        where: 'hobby',
        text: 'Small improvements to the game UI whenever something bugs me.',
        tech: 'Lua',
      },
    ],
  },
  off: {
    title: 'Off hours',
    lede: 'What I do when I am not coding.',
    items: [
      { id: 'monster', title: 'Monster', text: 'I collect the cans.' },
      {
        id: 'cats',
        icon: 'cats',
        title: 'Mañosa & Popy',
        text: 'My two cats. Mañosa is 17 and Popy is 9; they run the house.',
      },
      { id: 'moto', icon: 'moto', title: 'Motorcycle', text: 'I ride an MRC 300.' },
      {
        id: 'linux',
        icon: 'linux',
        title: 'Linux',
        text: 'I use CachyOS as my main system.',
      },
      {
        id: 'games',
        icon: 'games',
        title: 'Games',
        text: 'Half-Life 2 is my undisputed favorite. The rest rotates.',
        games: [
          { name: 'Half-Life 2', note: 'the favorite', fav: true },
          { name: 'World of Warcraft', note: 'with Lua addons' },
          { name: 'League of Legends' },
          { name: 'Counter-Strike 2' },
          { name: 'Warframe' },
        ],
      },
    ],
    tally: 'lost count',
    cassette: {
      title: 'On rotation',
      side: 'side A, on repeat',
      text: 'YMO "Technopolis", Telan Devik, synthwave and chiptune.',
      play: 'Press play',
      pause: 'Pause',
      prev: 'Previous track',
      next: 'Next track',
      playing: 'Playing',
      paused: 'Paused',
      tracklist: 'Track list',
    },
  },
  cv: {
    title: 'Career',
    lede: 'The short version. If you need the full CV, there is a button for that.',
    jobs: [
      {
        period: '2025 → today',
        company: 'NTT DATA',
        client: 'client: LATAM Airlines',
        role: 'Software Engineer, AI and Cloud',
        work: 'AI agents in production on AWS Bedrock, the APIs and Lambdas behind their actions, evaluation and observability.',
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
        role: 'Full Stack and mobile',
        work: 'Laravel, Flutter and Android.',
      },
      {
        period: '2021 → 2022',
        company: 'Grupo Firma',
        role: 'Full Stack',
        work: 'Led a team of four on an HR system built with Node and Angular.',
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
      { name: 'Backend', items: ['Spring Boot', 'Node.js', 'FastAPI', 'Laravel', 'REST/OpenAPI', 'SOAP'] },
      { name: 'Frontend and apps', items: ['Vue 3', 'React', 'Angular', 'Expo/React Native', 'Tauri'] },
      {
        name: 'Cloud and data',
        items: [
          'AWS Lambda',
          'DynamoDB',
          'S3',
          'ECS Fargate',
          'CloudWatch',
          'GKE',
          'BigQuery',
          'PostgreSQL',
          'MySQL',
          'SQL Server',
        ],
      },
      { name: 'Infra', items: ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Git'] },
    ],
    cvButton: 'Download / print CV',
    cvHint: 'Opens the print dialog; choose "Save as PDF" to get the file.',
  },
  footer: {
    sign: 'Thanks for stopping by.',
    text: 'Questions or ideas? Reach me on GitHub or LinkedIn.',
    fine: 'Made by Luis, in Chile.',
  },
  print: {
    profileTitle: 'Profile',
    profile:
      'Software engineer in Chile. Backend at heart, with years of Java and Spring; today I design, build and run AI agents in production: I wire them into real systems, evaluate them and measure that they work.',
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
      'Luis. Software engineer, in Chile.',
      'I build and run AI agents in production.',
      'Backend at heart: years of Java and Spring.',
      'Now: NTT DATA, for LATAM Airlines.',
    ],
    projectsFoot: `More code at ${LINKS.githubLabel}`,
    cvFoot: 'Details in the Career section.',
    hobbies: [
      'Moto ......... MRC 300',
      'Cats ......... Mañosa (17) and Popy (9)',
      'System ....... CachyOS',
      'Monster ...... I collect the cans (lost count)',
      'Music ........ YMO "Technopolis", Telan Devik, synthwave',
      'Games ........ Half-Life 2 (favorite), WoW, LoL, CS2, Warframe',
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
  },
};

export const content: Record<Lang, Content> = { es, en };
