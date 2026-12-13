import React from 'react';

interface SectionLabelProps {
  number: string;
  label: string;
  className?: string;
}

const SectionLabel: React.FC<SectionLabelProps> = ({ number, label, className = '' }) => {
  return (
    <div className={`flex items-center gap-3 mb-6 ${className}`}>
      <span className="display-font text-[10px] sm:text-xs text-[var(--amber)]">[{number}]</span>
      <span
        className="display-font text-[10px] sm:text-xs tracking-[0.3em] text-[var(--fg)]"
        style={{ textShadow: '0 0 10px var(--border-glow)' }}
      >
        {label}
      </span>
      <div
        className="flex-1 h-px"
        style={{
          background: 'linear-gradient(90deg, var(--border-bright), transparent)',
        }}
      />
    </div>
  );
};

export default SectionLabel;
