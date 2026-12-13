import React from 'react';
import { Mail, Phone, MapPin, Award, GraduationCap, Briefcase, Wrench, Link2 } from 'lucide-react';
import SectionLabel from '../components/ui/SectionLabel';
import GlitchText from '../components/ui/GlitchText';
import RetroWindow from '../components/ui/RetroWindow';
import { BIRTH_DATE, calculateAge } from '../utils/age';

const age = calculateAge(BIRTH_DATE);

const Badge: React.FC<{ children: React.ReactNode; tone?: 'green' | 'amber' | 'magenta' }> = ({
  children,
  tone = 'green',
}) => {
  const tones = {
    green: {
      color: 'var(--fg)',
      border: 'var(--fg-darker)',
      bg: 'var(--badge-tint)',
    },
    amber: {
      color: 'var(--amber)',
      border: 'var(--amber-dim)',
      bg: 'var(--badge-tint)',
    },
    magenta: {
      color: 'var(--magenta)',
      border: 'var(--magenta)',
      bg: 'var(--badge-tint)',
    },
  }[tone];
  return (
    <span
      className="inline-block px-2 py-1 text-xs mono-font mr-1.5 mb-1.5"
      style={{
        color: tones.color,
        border: `1px solid ${tones.border}`,
        background: tones.bg,
      }}
    >
      {children}
    </span>
  );
};

const Field: React.FC<{ label: string; value: React.ReactNode; icon?: React.ReactNode }> = ({
  label,
  value,
  icon,
}) => (
  <div className="flex items-center gap-2 text-sm">
    {icon}
    <span className="display-font text-[9px] text-[var(--amber)]">{label}:</span>
    <span className="text-[var(--fg)]">{value}</span>
  </div>
);

interface Experience {
  company: string;
  period: string;
  location: string;
  position: string;
  description?: string;
  responsibilities?: string[];
  achievements?: string[];
  projects?: {
    name: string;
    description: string;
    responsibilities?: string[];
    integrations?: string[];
    technologies?: string[];
  }[];
  technologies?: string[];
}

const EXPERIENCES: Experience[] = [
  {
    company: 'NTT DATA',
    period: 'Oct 2025 → actualidad',
    location: 'Remoto · Cliente: LATAM Airlines',
    position: 'Software Engineer · AI / Cloud',
    description:
      'Desarrollo de agentes de IA y backends multi-cloud para iniciativas internas del cliente.',
    responsibilities: [
      'Diseño e implementación de agentes IA sobre Amazon Bedrock + AWS Lambda.',
      'Backends en Google Cloud (Cloud Run / Functions) para servicios de soporte de los agentes.',
      'Construcción de MCP servers (Model Context Protocol) como herramientas para los agentes.',
      'Automatización de extracción de información con Playwright (scraping orquestado).',
      'Integraciones multi-cloud AWS ↔ GCP, IAM, networking y observabilidad.',
    ],
    technologies: [
      'Amazon Bedrock', 'AWS Lambda', 'Google Cloud Run', 'Python',
      'TypeScript', 'MCP', 'Playwright', 'Docker', 'IaC',
    ],
  },
  {
    company: 'Valposystems',
    period: 'Oct 2023 → Abr 2025',
    location: 'Talca, Chile',
    position: 'Programador Full Stack',
    projects: [
      {
        name: 'EVAST · Sistema de gestión de riesgos en salud',
        description:
          'Vigilancia ambiental y salud de trabajadores expuestos a agentes de riesgo, incluyendo manejo de RPSL.',
        responsibilities: [
          'Diseño, desarrollo y mantenimiento del sistema EVAST en producción.',
          'Implementación y mantenimiento de servicios backend optimizando rendimiento y seguridad.',
          'Revisión de código y pruebas de integración para garantizar calidad.',
          'Mejoras continuas basadas en feedback de usuarios.',
        ],
        integrations: [
          'Servicios SOAP para envío de e-docs al organismo SUSESO.',
          'JAXB para manipulación de e-docs.',
          'Cumplimiento normativo del Instituto de Seguridad Laboral (ISL).',
        ],
        technologies: [
          'Spring Boot', 'Apache Camel', 'Angular 8', 'JBoss Fuse EAP',
          'SQL Server', 'SOAP', 'JAXB', 'Git/Gitflow', 'SCRUM',
        ],
      },
    ],
  },
  {
    company: 'Gas Maule SPA',
    period: 'Sep 2022 → Dic 2022',
    location: 'Talca, Chile',
    position: 'Full Stack + Mobile + Cloud Admin',
    responsibilities: [
      'Desarrollo sobre sistema existente Laravel.',
      'App móvil de reparto de choferes (Android Studio).',
      'App móvil de pedido de gas para clientes (Flutter, publicada en Play Store).',
      'Administración de aplicaciones en Huawei Cloud ECS.',
      'Gestión del dominio gasmaule.cl y Azure AD para correos.',
    ],
    technologies: [
      'Laravel', 'Android Studio', 'Flutter', 'Huawei Cloud',
      'Azure AD', 'PHP', 'MySQL',
    ],
  },
  {
    company: 'Grupo Firma Holding Empresarial',
    period: 'Oct 2021 → Jul 2022',
    location: 'Talca, Chile',
    position: 'Programador Full Stack (líder equipo 4 devs)',
    description: 'Desarrollo integral de sistema de RRHH.',
    achievements: [
      'Sistema completo de RRHH: empleados, liquidaciones, documentos.',
      'Generación automática y distribución digital de documentos.',
      'Sistema de seguimiento de vacaciones y ausencias.',
      'Lideré equipo de 4 desarrolladores.',
      'Metodología de prototipos para desarrollo iterativo.',
    ],
    technologies: [
      'NodeJS 16', 'Angular 13', 'MySQL', 'Linux', 'PM2',
      'Sequelize', 'REST', 'JWT',
    ],
  },
  {
    company: 'Ceho Servicios',
    period: 'Feb 2021 → Oct 2021',
    location: 'Regiones V, VI, VII, VIII — Chile',
    position: 'Soporte Informático en Terreno',
    responsibilities: [
      'Asistencia técnica Totalpack: instalación y mantención hardware.',
      'Asistencia técnica Atos: telefonía IP y centrales telefónicas.',
      'Mantenimiento preventivo y correctivo de equipos.',
      'Configuración y mantenimiento de redes.',
    ],
    technologies: ['Windows Server', 'Redes IP', 'VoIP', 'Hardware'],
  },
  {
    company: 'Colegio San Ignacio de Talca',
    period: 'Jun 2019 → Feb 2020',
    location: 'Talca, Chile',
    position: 'Encargado Informático',
    responsibilities: [
      'Soporte informático general y red interna.',
      'Gestión de sistemas de información educativa.',
      'Soporte a usuarios (profesores y personal).',
    ],
    technologies: ['Windows Server', 'LAN/WAN', 'Active Directory'],
  },
  {
    company: 'Clínica Lircay',
    period: 'Abr 2018 → Feb 2019',
    location: 'Talca, Chile',
    position: 'Soporte Informático',
    responsibilities: [
      'Soporte de sistema propietario de procesos internos.',
      'Desarrollo de sistemas auxiliares en PHP.',
      'Mantenimiento equipos médicos computarizados y respaldos.',
    ],
    technologies: ['PHP', 'MySQL', 'Sistemas Clínicos', 'Backups'],
  },
];

const EDUCATION = [
  {
    period: 'Mar 2019 → Dic 2020',
    institution: 'Universidad Católica del Maule',
    degree: 'Ingeniería en Ejecución Informática',
    status: 'Egresado (no titulado)',
    statusTone: 'amber' as const,
  },
  {
    period: 'Mar 2016 → Dic 2018',
    institution: 'CFT San Agustín',
    degree: 'Analista Programador',
    status: 'Titulado',
    statusTone: 'green' as const,
  },
  {
    period: 'Mar 2012 → Dic 2015',
    institution: 'Centro Educacional Luis Rutten',
    degree: 'Mecánica Automotriz',
    status: 'Titulado',
    statusTone: 'green' as const,
  },
];

const CERTIFICATIONS = [
  {
    title: 'Scrum Fundamentals',
    org: 'SCRUMstudy',
    link: 'https://c46e136a583f7e334124-ac22991740ab4ff17e21daf2ed577041.ssl.cf1.rackcdn.com/Certificate/ScrumFundamentalsCertified-luisestebanc%C3%A9spedessepulveda.-932279.pdf',
  },
  {
    title: 'Desarrollo de aplicaciones JAVA',
    org: 'MindHub',
    link: 'https://www.credly.com/badges/2c88e9d6-41e6-4aab-8bdf-084e66cf782b',
  },
  {
    title: 'Programador Angular',
    org: 'Edutin Academy',
    link: 'https://app.edutin.com/verify/10410494',
  },
];

const SKILLS_GROUPS = [
  {
    label: 'LANGUAGES',
    items: ['Java 1.8/11', 'TypeScript', 'JavaScript', 'Python 3+', 'PHP', '.NET'],
    tone: 'green' as const,
  },
  {
    label: 'FRAMEWORKS',
    items: ['Spring Boot', 'Angular 8-13', 'React', 'NodeJS 16+', 'Laravel 7', 'Ionic', 'Flask', 'Flutter'],
    tone: 'amber' as const,
  },
  {
    label: 'DATABASES_SQL',
    items: ['MySQL', 'PostgreSQL', 'Microsoft SQL', 'Oracle', 'MariaDB'],
    tone: 'green' as const,
  },
  {
    label: 'DATABASES_NOSQL',
    items: ['MongoDB', 'Redis', 'Cassandra'],
    tone: 'green' as const,
  },
  {
    label: 'DEVOPS',
    items: ['Docker', 'Jenkins', 'GitHub Actions', 'Linux Admin', 'PM2'],
    tone: 'magenta' as const,
  },
  {
    label: 'CLOUD',
    items: ['AWS (Lambda, Bedrock)', 'Google Cloud (Run, Functions)', 'Railway', 'Huawei Cloud', 'Azure AD', 'WireGuard VPN'],
    tone: 'magenta' as const,
  },
  {
    label: 'AI / AUTOMATION',
    items: ['Amazon Bedrock', 'AI Agents', 'MCP (Model Context Protocol)', 'Playwright (scraping)'],
    tone: 'amber' as const,
  },
  {
    label: 'TESTING',
    items: ['Postman', 'SonarQube', 'Unit Testing'],
    tone: 'amber' as const,
  },
  {
    label: 'OTHER',
    items: ['REST', 'SOAP', 'WebSockets', 'OAuth2/JWT', 'SSL/TLS', 'JAXB', 'Apache Camel', 'Scrum'],
    tone: 'green' as const,
  },
];

const Resume: React.FC = () => {
  return (
    <main
      className="relative"
      style={{ padding: 'var(--padding-main-y) var(--padding-main-x)' }}
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-8">

        {/* HERO HEADER */}
        <RetroWindow title="cat ~/curriculum_vitae.md">
          <div className="p-5 sm:p-7">
            <p className="display-font text-[10px] text-[var(--amber)] mb-2 tracking-[0.3em]">
              # CURRICULUM_VITAE
            </p>
            <GlitchText
              text="Luis E. Cespedes"
              as="h1"
              className="display-font text-xl sm:text-3xl mb-4 inline-block"
            />
            <p className="text-[var(--fg-dim)] text-lg mb-5">
              Backend-first Full Stack Developer · {age} años
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              <Field
                icon={<Mail className="w-4 h-4 text-[var(--fg-darker)]" />}
                label="email"
                value={
                  <a href="mailto:luis.cespedes.sep01@gmail.com">
                    luis.cespedes.sep01@gmail.com
                  </a>
                }
              />
              <Field
                icon={<Phone className="w-4 h-4 text-[var(--fg-darker)]" />}
                label="phone"
                value="(+569) 53618681"
              />
              <Field
                icon={<MapPin className="w-4 h-4 text-[var(--fg-darker)]" />}
                label="base"
                value="Maule, Chile"
              />
              <Field
                icon={<span className="text-[var(--fg-darker)]">$</span>}
                label="born"
                value="20/06/1997"
              />
            </div>
          </div>
        </RetroWindow>

        {/* SKILLS */}
        <section>
          <SectionLabel number="01" label="TECHNICAL_SKILLS" />
          <div className="pixel-border bg-[var(--bg-soft)] p-5">
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
              {SKILLS_GROUPS.map((g) => (
                <div key={g.label}>
                  <p className="display-font text-[9px] text-[var(--amber)] mb-2">
                    ./{g.label.toLowerCase()}
                  </p>
                  <div className="flex flex-wrap">
                    {g.items.map((it) => (
                      <Badge key={it} tone={g.tone}>{it}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section>
          <SectionLabel number="02" label="WORK_EXPERIENCE" />
          <div className="space-y-5">
            {EXPERIENCES.map((exp) => (
              <div key={exp.company} className="pixel-border bg-[var(--bg-soft)] p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 pb-2 border-b border-dashed border-[var(--border)]">
                  <div>
                    <h3 className="display-font text-sm sm:text-base text-[var(--fg-bright)]">
                      {exp.company}
                    </h3>
                    <p className="text-[var(--fg-dim)] text-sm flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 inline" />
                      {exp.position}
                    </p>
                    <p className="text-[var(--fg-darker)] text-xs">{exp.location}</p>
                  </div>
                  <span className="display-font text-[10px] text-[var(--amber)] whitespace-nowrap">
                    {exp.period}
                  </span>
                </div>

                {exp.description && (
                  <p className="text-[var(--fg-dim)] text-sm mb-3">{exp.description}</p>
                )}

                {exp.projects?.map((p) => (
                  <div key={p.name} className="mb-3 pl-3 border-l-2 border-[var(--amber-dim)]">
                    <h4 className="text-[var(--amber)] font-bold text-sm mb-1">
                      &gt; {p.name}
                    </h4>
                    <p className="text-[var(--fg-dim)] text-sm mb-2">{p.description}</p>

                    {p.responsibilities && (
                      <ul className="space-y-1 mb-3">
                        {p.responsibilities.map((r, i) => (
                          <li key={i} className="text-[var(--fg)] text-sm flex gap-2">
                            <span className="text-[var(--fg-darker)]">▸</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {p.integrations && (
                      <div className="mb-3">
                        <p className="display-font text-[9px] text-[var(--magenta)] mb-1 flex items-center gap-1">
                          <Wrench className="w-3 h-3" /> INTEGRATIONS
                        </p>
                        <ul className="space-y-1">
                          {p.integrations.map((i, idx) => (
                            <li key={idx} className="text-[var(--fg-dim)] text-sm flex gap-2">
                              <span className="text-[var(--magenta)]">◇</span>
                              <span>{i}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {p.technologies && (
                      <div className="flex flex-wrap">
                        {p.technologies.map((t) => (
                          <Badge key={t} tone="amber">{t}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {exp.responsibilities && (
                  <ul className="space-y-1 mb-3">
                    {exp.responsibilities.map((r, i) => (
                      <li key={i} className="text-[var(--fg)] text-sm flex gap-2">
                        <span className="text-[var(--fg-darker)]">▸</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.achievements && (
                  <div className="mb-3">
                    <p className="display-font text-[9px] text-[var(--amber)] mb-1">ACHIEVEMENTS</p>
                    <ul className="space-y-1">
                      {exp.achievements.map((a, i) => (
                        <li key={i} className="text-[var(--fg)] text-sm flex gap-2">
                          <span className="text-[var(--amber)]">★</span>
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exp.technologies && (
                  <div className="flex flex-wrap pt-2">
                    {exp.technologies.map((t) => (
                      <Badge key={t} tone="green">{t}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* EDUCATION */}
        <section>
          <SectionLabel number="03" label="EDUCATION" />
          <div className="grid sm:grid-cols-3 gap-4">
            {EDUCATION.map((edu) => (
              <div key={edu.institution} className="pixel-border bg-[var(--bg-soft)] p-4">
                <GraduationCap className="w-5 h-5 text-[var(--amber)] mb-2" />
                <p className="display-font text-[9px] text-[var(--amber)] mb-1">{edu.period}</p>
                <p className="text-[var(--fg-bright)] font-bold text-sm leading-tight mb-1">
                  {edu.institution}
                </p>
                <p className="text-[var(--fg-dim)] text-xs mb-2">{edu.degree}</p>
                <Badge tone={edu.statusTone}>{edu.status}</Badge>
              </div>
            ))}
          </div>
        </section>

        {/* CERTIFICATIONS */}
        <section>
          <SectionLabel number="04" label="CERTIFICATIONS" />
          <div className="grid sm:grid-cols-3 gap-4">
            {CERTIFICATIONS.map((c) => (
              <a
                key={c.title}
                href={c.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
                style={{ borderBottom: 'none' }}
              >
                <div className="pixel-border bg-[var(--bg-soft)] p-4 h-full group-hover:border-[var(--fg)] group-hover:bg-[var(--bg-deep)] transition-colors">
                  <Award className="w-5 h-5 text-[var(--amber)] mb-2" />
                  <p className="display-font text-[9px] text-[var(--fg-darker)] mb-1">{c.org}</p>
                  <p className="text-[var(--fg-bright)] font-bold text-sm leading-tight mb-3">
                    {c.title}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--amber)] group-hover:text-[var(--fg)]">
                    <Link2 className="w-3 h-3" /> verify ↗
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="text-center pt-6 pb-4">
          <p className="display-font text-[9px] text-[var(--fg-darker)]">
            EOF · cat closed file at exit code 0 · saved by `:wq`
          </p>
        </footer>
      </div>
    </main>
  );
};

export default Resume;
