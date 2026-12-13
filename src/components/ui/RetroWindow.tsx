import React from 'react';

interface RetroWindowProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  controls?: boolean;
}

const RetroWindow: React.FC<RetroWindowProps> = ({
  title,
  children,
  className = '',
  controls = true,
}) => {
  return (
    <div className={`flex flex-col ${className}`}>
      <div
        className="flex items-center justify-between gap-2 px-3 py-1.5 min-w-0"
        style={{
          background: 'var(--border-bright)',
          color: 'var(--fg-bright)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {controls && (
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="w-2.5 h-2.5 bg-[var(--danger)] block" style={{ boxShadow: '0 0 4px var(--danger)' }} />
              <span className="w-2.5 h-2.5 bg-[var(--warn)] block" style={{ boxShadow: '0 0 4px var(--warn)' }} />
              <span className="w-2.5 h-2.5 bg-[var(--fg)] block" style={{ boxShadow: '0 0 4px var(--fg)' }} />
            </div>
          )}
          <p className="display-font text-[9px] sm:text-xs ml-1 sm:ml-2 truncate min-w-0">{title}</p>
        </div>
        <div className="display-font text-[10px] text-[var(--bg-deep)] opacity-60 flex-shrink-0">─ □ ✕</div>
      </div>
      <div
        className="flex-1"
        style={{
          background: 'var(--bg-deep)',
          border: `${'var(--border-width)'} solid var(--border-bright)`,
          borderTop: 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default RetroWindow;
