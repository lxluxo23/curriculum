import type { OffIcon } from '../content';

const INK = '#2B2520';
const SIGNAL = '#2B47C6';
const LINE = '#CFC5B4';

export function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M0 1.15C0 .52.52 0 1.17 0h13.66C15.48 0 16 .52 16 1.15v13.7c0 .63-.52 1.15-1.17 1.15H1.17C.52 16 0 15.48 0 14.85V1.15zm4.94 12.24V6.17H2.54v7.22h2.4zM3.74 5.18c.84 0 1.36-.55 1.36-1.25-.01-.71-.52-1.25-1.34-1.25-.82 0-1.36.54-1.36 1.25 0 .7.52 1.25 1.33 1.25h.01zm4.91 8.21V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.22.66 1.22 1.64v3.86h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.19V6.17h-2.4c.03.68 0 7.22 0 7.22h2.4z" />
    </svg>
  );
}

/** Small ink line drawings for the off-hours shelf. */
export function OffHoursIcon({ icon }: { icon: OffIcon }) {
  const common = { viewBox: '0 0 64 64', 'aria-hidden': true, focusable: false } as const;
  switch (icon) {
    case 'moto':
      return (
        <svg {...common}>
          <circle cx="15" cy="42" r="10" fill="none" stroke={INK} strokeWidth="2" />
          <circle cx="49" cy="42" r="10" fill="none" stroke={INK} strokeWidth="2" />
          <circle cx="15" cy="42" r="2" fill={INK} />
          <circle cx="49" cy="42" r="2" fill={INK} />
          <path d="M15 42 L26 28 H38 L49 42" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 28 L28 21 H36" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M38 28 L42 18 H47" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M27 34 H37" stroke={SIGNAL} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'cats':
      return (
        <svg {...common}>
          <path d="M6 48 V30 L10 22 L14 28 H22 L26 22 L30 30 V48 Z" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 48 V32 L38 24 L42 30 H50 L54 24 L58 32 V48 Z" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="14" cy="36" r="1.8" fill={INK} />
          <circle cx="22" cy="36" r="1.8" fill={INK} />
          <path d="M41 37 h4 M47 37 h4" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18 41 l-1.5 1.5 M18 41 l1.5 1.5" stroke={SIGNAL} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M46 41 l-1.5 1.5 M46 41 l1.5 1.5" stroke={SIGNAL} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="2" y1="52" x2="62" y2="52" stroke={LINE} strokeWidth="1.2" />
        </svg>
      );
    case 'linux':
      return (
        <svg {...common}>
          <rect x="8" y="12" width="48" height="34" rx="3" fill="none" stroke={INK} strokeWidth="2" />
          <path d="M16 24 l6 5 l-6 5" fill="none" stroke={SIGNAL} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26 35 h12" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M24 52 h16 M32 46 v6" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'games':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="24" fill="none" stroke={INK} strokeWidth="2" />
          <path
            d="M22 18 H28 L42 46 M33 28 L22 46"
            fill="none"
            stroke={SIGNAL}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
