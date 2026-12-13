import React from 'react';

interface SpellSlotsProps {
  label: string;
  maxSlots: number;
  usedSlots: number;
  level: number;
  detail?: string;
}

const SpellSlots: React.FC<SpellSlotsProps> = ({ label, maxSlots, usedSlots, level, detail }) => {
  const slots = Array.from({ length: maxSlots }, (_, i) => i < usedSlots);

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="display-font text-[10px] text-[var(--amber)] flex-shrink-0">
          L{level}
        </span>
        <span className="font-bold text-[var(--fg)] truncate">{label}</span>
        {detail && (
          <span className="text-sm text-[var(--fg-darker)] hidden sm:inline truncate">
            {detail}
          </span>
        )}
      </div>
      <div className="flex gap-1.5 flex-shrink-0">
        {slots.map((filled, i) => (
          <svg
            key={i}
            width="14"
            height="14"
            viewBox="0 0 16 16"
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: filled ? 'drop-shadow(0 0 3px var(--fg))' : 'none' }}
          >
            <polygon
              points="8,1 15,8 8,15 1,8"
              fill={filled ? 'var(--fg)' : 'none'}
              stroke="var(--fg-dim)"
              strokeWidth="1.5"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};

export default SpellSlots;
