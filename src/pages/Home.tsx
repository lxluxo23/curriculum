import React from 'react';
import { Terminal as TerminalIcon, FileText, Code2, Mail, Github, Linkedin, Music as MusicIcon } from 'lucide-react';
import GlitchText from '../components/ui/GlitchText';
import WavyText from '../components/ui/WavyText';
import CharacterCard from '../components/ui/CharacterCard';
import SpellSlots from '../components/ui/SpellSlots';
import RetroCard from '../components/ui/RetroCard';
import SectionLabel from '../components/ui/SectionLabel';
import VimBar from '../components/ui/VimBar';
import MiniPlayer from '../components/ui/MiniPlayer';

const skills = [
  { label: 'Java / Spring Boot', detail: 'EVAST · SOAP · Camel', level: 9, max: 4, used: 4 },
  { label: 'TypeScript / JS', detail: 'React, Angular, Node', level: 8, max: 4, used: 3 },
  { label: 'Python', detail: 'AI agents · scraping', level: 8, max: 4, used: 3 },
  { label: 'AWS (Bedrock+Lambda)', detail: 'agentes IA · serverless', level: 7, max: 3, used: 3 },
  { label: 'Google Cloud', detail: 'Run · Functions', level: 7, max: 3, used: 2 },
  { label: 'AI Agents · MCP', detail: 'Bedrock · Playwright', level: 7, max: 3, used: 3 },
  { label: 'SQL · NoSQL', detail: '8 motores distintos', level: 8, max: 4, used: 3 },
  { label: 'Docker / Linux', detail: 'CI/CD, Jenkins, GH Actions', level: 7, max: 3, used: 2 },
];

const stats = [
  { label: 'XP', value: '4+ years' },
  { label: 'CLASS', value: 'AI/Cloud + Full Stack' },
  { label: 'GUILD', value: 'NTT DATA · LATAM' },
  { label: 'BASE', value: 'Talca, CL · remote' },
];

const Home: React.FC = () => {
  return (
    <main
      className="relative"
      style={{ padding: 'var(--padding-main-y) var(--padding-main-x)' }}
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-10">

        {/* HERO */}
        <section className="text-center pt-6">
          <p className="display-font text-[10px] text-[var(--amber)] mb-3 tracking-[0.3em]">
            ─── INITIALIZING SHELL... ───
          </p>
          <GlitchText
            text="LUIS_CESPEDES"
            as="h1"
            className="display-font text-2xl sm:text-4xl md:text-5xl mb-4 inline-block"
          />
          <p className="text-[var(--fg-dim)] mb-2 text-base sm:text-lg">
            <WavyText text="Backend-first Full Stack Developer" delay={0.04} />
          </p>
          <p className="display-font text-[10px] text-[var(--fg-darker)]">
            &gt; chmod +x portfolio.exe && ./portfolio.exe
          </p>
        </section>

        <div
          className="flex items-center justify-center gap-2 text-[var(--border-bright)]"
        >
          <span className="h-px flex-1 bg-current opacity-50" />
          <span className="display-font text-[var(--fg-darker)]">+</span>
          <span className="h-px w-12 bg-current opacity-50" />
          <span className="display-font text-[var(--amber)]">◆</span>
          <span className="h-px w-12 bg-current opacity-50" />
          <span className="display-font text-[var(--fg-darker)]">+</span>
          <span className="h-px flex-1 bg-current opacity-50" />
        </div>

        {/* CHARACTER + STATS + MINI PLAYER */}
        <section>
          <SectionLabel number="01" label="PLAYER_INFO" />
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <CharacterCard initials="LC" />
            <div className="pixel-border p-4 bg-[var(--bg-soft)] lg:col-span-1">
              <p className="display-font text-[10px] text-[var(--amber)] mb-3">
                === CHARACTER_SHEET ===
              </p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {stats.map((s) => (
                  <div key={s.label} className="flex justify-between gap-2 border-b border-dashed border-[var(--border)] py-1">
                    <span className="display-font text-[9px] text-[var(--fg-darker)]">{s.label}</span>
                    <span className="text-[var(--fg)] text-sm font-bold">{s.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="inline-block w-2 h-2 rounded-full bg-[var(--fg)] animate-pulse" style={{ boxShadow: '0 0 8px var(--fg)' }} />
                <span className="text-[var(--fg)]">STATUS:</span>
                <span className="text-[var(--amber)] font-bold">disponible para trabajo</span>
              </div>
              <p className="text-sm text-[var(--fg-darker)] mt-2 leading-relaxed">
                Actualmente en NTT DATA construyendo agentes de IA sobre Amazon Bedrock + AWS
                Lambda, backends en GCP, MCPs y automatizaciones con Playwright. Background
                fuerte en Java/Spring (sistemas críticos: EVAST salud, RRHH, integraciones SOAP).
              </p>
            </div>
            <MiniPlayer />
          </div>
        </section>

        {/* SPELL SLOTS */}
        <section>
          <SectionLabel number="02" label="SKILL_TREE" />
          <div className="pixel-border bg-[var(--bg-soft)] p-4 sm:p-5">
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1">
              {skills.map((sk) => (
                <SpellSlots
                  key={sk.label}
                  label={sk.label}
                  detail={sk.detail}
                  level={sk.level}
                  maxSlots={sk.max}
                  usedSlots={sk.used}
                />
              ))}
            </div>
            <p className="display-font text-[9px] text-[var(--fg-darker)] mt-4 text-center">
              &gt; type `skills` en el terminal para ver el árbol completo
            </p>
          </div>
        </section>

        {/* VIM BAR */}
        <VimBar file="~/portfolio.md" mode="HOME" />

        {/* QUICK ACTIONS / CARDS */}
        <section>
          <SectionLabel number="03" label="QUICK_TRAVEL" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <RetroCard
              name="TERMINAL"
              description="$ ./portfolio.sh"
              link="/terminal"
              icon={<TerminalIcon className="w-7 h-7" />}
              hotkey="T"
            />
            <RetroCard
              name="CV.PDF"
              description="cat /home/cv"
              link="/cv"
              icon={<FileText className="w-7 h-7" />}
              hotkey="C"
            />
            <RetroCard
              name="PROJECTS"
              description="ls -la projects/"
              link="/terminal"
              icon={<Code2 className="w-7 h-7" />}
              hotkey="P"
            />
            <RetroCard
              name="GITHUB"
              description="@lxluxo23"
              link="https://github.com/lxluxo23"
              external
              icon={<Github className="w-7 h-7" />}
              hotkey="G"
            />
            <RetroCard
              name="LINKEDIN"
              description="@lcespedessep"
              link="https://www.linkedin.com/in/lcespedessep/"
              external
              icon={<Linkedin className="w-7 h-7" />}
              hotkey="L"
            />
            <RetroCard
              name="EMAIL"
              description="luis.cespedes.sep01"
              link="mailto:luis.cespedes.sep01@gmail.com"
              external
              icon={<Mail className="w-7 h-7" />}
              hotkey="M"
            />
            <RetroCard
              name="MUSIC"
              description="ls /etc/playlists"
              link="/music"
              icon={<MusicIcon className="w-7 h-7" />}
              hotkey="A"
            />
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-6 pb-4 text-center">
          <p className="display-font text-[9px] text-[var(--fg-darker)]">
            END_OF_FILE • last_compiled: {new Date().toLocaleDateString()} •{' '}
            <span className="text-[var(--amber)]">type</span>{' '}
            <span className="text-[var(--fg)]">help</span>{' '}
            <span className="text-[var(--amber)]">in terminal</span>
          </p>
        </footer>
      </div>
    </main>
  );
};

export default Home;
