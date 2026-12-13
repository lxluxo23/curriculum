import React, { useState, useRef, useEffect } from 'react';
import { Palette } from 'lucide-react';
import { useTheme, THEMES, Theme } from '../../contexts/ThemeContext';

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 text-[var(--fg-dim)] hover:text-[var(--amber)] transition-colors"
        aria-label="Theme"
        title="Theme"
        style={{ borderBottom: 'none' }}
      >
        <Palette className="w-5 h-5" />
        <span className="display-font text-[9px] hidden md:inline">{theme}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 min-w-[180px] z-50 pixel-border bg-[var(--bg-deep)]"
          style={{ boxShadow: '0 6px 24px rgba(0, 0, 0, 0.6)' }}
        >
          <div className="display-font text-[8px] text-[var(--amber)] px-3 pt-2 pb-1">
            === SELECT_THEME ===
          </div>
          {THEMES.map(t => (
            <button
              key={t.id}
              onClick={() => { setTheme(t.id as Theme); setOpen(false); }}
              className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[var(--bg-soft)] transition-colors"
              style={{
                background: theme === t.id ? 'var(--bg-soft)' : 'transparent',
                borderTop: '1px dashed var(--border)',
              }}
            >
              <span
                className="display-font text-[8px]"
                style={{ color: theme === t.id ? 'var(--amber)' : 'var(--fg-darker)' }}
              >
                {theme === t.id ? '▶' : ' '}
              </span>
              <span className="flex-1">
                <span className="display-font text-[10px] block text-[var(--fg)]">{t.label}</span>
                <span className="text-xs text-[var(--fg-darker)]">{t.desc}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
