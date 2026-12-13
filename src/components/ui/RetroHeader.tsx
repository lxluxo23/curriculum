import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Github, Linkedin, Mail } from 'lucide-react';
import ThemeSwitcher from './ThemeSwitcher';
import BgmToggle from './BgmToggle';

const RetroHeader: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: 'home', path: '/' },
    { label: 'terminal', path: '/terminal' },
    { label: 'cv', path: '/cv' },
    { label: 'music', path: '/music' },
  ];

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-sm"
      style={{
        background: 'var(--header-bg)',
        borderBottom: '2px solid var(--border-bright)',
        boxShadow: '0 0 20px var(--border-glow)',
      }}
    >
      <div
        className="flex items-center justify-between gap-4 py-3"
        style={{ padding: '0.75rem var(--padding-main-x)' }}
      >
        <Link
          to="/"
          className="flex items-center gap-3 group"
          style={{ borderBottom: 'none' }}
        >
          <div
            className="w-9 h-9 flex items-center justify-center pixel-border-bright bg-[var(--bg-deep)] group-hover:bg-[var(--fg-darker)] transition-colors"
          >
            <span className="display-font text-xs text-[var(--fg)] group-hover:text-[var(--bg-deep)]">
              LC
            </span>
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="display-font text-xs text-[var(--fg-bright)]">luis_cespedes</p>
            <p className="text-xs text-[var(--fg-darker)] blink-cursor">
              full_stack.dev
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="display-font text-[10px] sm:text-xs px-3 py-2 transition-all"
                style={{
                  color: active ? 'var(--bg-deep)' : 'var(--fg-dim)',
                  background: active ? 'var(--fg)' : 'transparent',
                  borderBottom: active ? 'none' : '2px solid transparent',
                  textShadow: active ? 'none' : '0 0 6px var(--border-glow)',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.borderBottomColor = 'var(--amber)';
                    (e.currentTarget as HTMLElement).style.color = 'var(--amber)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.borderBottomColor = 'transparent';
                    (e.currentTarget as HTMLElement).style.color = 'var(--fg-dim)';
                  }
                }}
              >
                ./{item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <BgmToggle />
          <ThemeSwitcher />
          <span className="w-px h-5 bg-[var(--border-bright)] hidden sm:block" />
          <a
            href="https://github.com/lxluxo23"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-[var(--fg-dim)] hover:text-[var(--amber)] transition-colors hidden sm:inline-flex"
            style={{ borderBottom: 'none' }}
          >
            <Github className="w-5 h-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/lcespedessep/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-[var(--fg-dim)] hover:text-[var(--amber)] transition-colors hidden sm:inline-flex"
            style={{ borderBottom: 'none' }}
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href="mailto:luis.cespedes.sep01@gmail.com"
            aria-label="Email"
            className="text-[var(--fg-dim)] hover:text-[var(--amber)] transition-colors hidden sm:inline-flex"
            style={{ borderBottom: 'none' }}
          >
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </div>

      <div className="md:hidden flex justify-center pb-2 gap-1 flex-wrap">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className="display-font text-[9px] px-2 py-1"
              style={{
                color: active ? 'var(--bg-deep)' : 'var(--fg-dim)',
                background: active ? 'var(--fg)' : 'transparent',
                borderBottom: 'none',
              }}
            >
              ./{item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
};

export default RetroHeader;
