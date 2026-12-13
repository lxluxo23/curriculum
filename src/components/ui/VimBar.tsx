import React, { useEffect, useState } from 'react';

interface VimBarProps {
  file?: string;
  mode?: string;
  encoding?: string;
}

const VimBar: React.FC<VimBarProps> = ({
  file = '~/portfolio.md',
  mode = 'NORMAL',
  encoding = 'utf-8',
}) => {
  const [line, setLine] = useState(1);
  const [col, setCol] = useState(1);

  useEffect(() => {
    const handler = () => {
      const scroll = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = totalHeight > 0 ? Math.round((scroll / totalHeight) * 100) : 0;
      setLine(Math.max(1, Math.min(99, pct)));
      setCol(1);
    };
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div
      className="w-full grid items-center display-font text-[9px] sm:text-[10px]"
      style={{
        gridTemplateColumns: 'auto 1fr auto auto auto',
        background: 'var(--fg-darker)',
        color: 'var(--bg-deep)',
      }}
    >
      <span className="px-2 py-1 bg-[var(--amber)] text-[var(--bg-deep)]">{mode}</span>
      <span className="px-3 py-1 truncate">{file}</span>
      <span className="px-2 py-1 hidden sm:inline">{encoding}</span>
      <span className="px-2 py-1">{line},{col}</span>
      <span className="px-2 py-1">{line < 5 ? 'Top' : line > 95 ? 'Bot' : `${line}%`}</span>
    </div>
  );
};

export default VimBar;
