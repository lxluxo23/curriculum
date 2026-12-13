import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'phosphor' | 'amber' | 'muted' | 'blue' | 'paper';

export const THEMES: Array<{ id: Theme; label: string; desc: string }> = [
  { id: 'phosphor', label: 'PHOSPHOR', desc: 'green CRT' },
  { id: 'amber',    label: 'AMBER',    desc: 'warm CRT' },
  { id: 'muted',    label: 'MUTED',    desc: 'desaturated sage' },
  { id: 'blue',     label: 'BLUE',     desc: 'legacy IBM cyan (default)' },
  { id: 'paper',    label: 'PAPER',    desc: 'light mode' },
];

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};

interface ThemeProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'portfolio-theme';

const readSavedTheme = (): Theme => {
  if (typeof window === 'undefined') return 'blue';
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (saved && THEMES.some(t => t.id === saved)) return saved;
  } catch {}
  return 'blue';
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(readSavedTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
  }, [theme]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggleTheme = () => {
    const idx = THEMES.findIndex(t => t.id === theme);
    setThemeState(THEMES[(idx + 1) % THEMES.length].id);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
