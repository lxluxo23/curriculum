import React from 'react';
import { Link } from 'react-router-dom';

interface RetroCardProps {
  name: string;
  description?: string;
  link: string;
  external?: boolean;
  icon: React.ReactNode;
  hotkey?: string;
}

const RetroCard: React.FC<RetroCardProps> = ({
  name,
  description,
  link,
  external,
  icon,
  hotkey,
}) => {
  const inner = (
    <div
      className="group block h-full pixel-border p-4 sm:p-5 relative transition-all duration-200 hover:bg-[var(--bg-soft)] hover:border-[var(--fg)] hover:shadow-[0_0_18px_var(--border-glow)]"
      style={{
        background:
          'linear-gradient(transparent 60%, rgba(0,255,136,0.08)) 0 100px no-repeat var(--bg-deep)',
      }}
    >
      {hotkey && (
        <span className="absolute top-1.5 right-2 display-font text-[8px] text-[var(--fg-darker)] group-hover:text-[var(--amber)]">
          [{hotkey}]
        </span>
      )}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 flex items-center justify-center text-[var(--fg)] group-hover:text-[var(--amber)] transition-colors">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="display-font text-xs sm:text-sm text-[var(--fg-bright)] mb-1 group-hover:text-[var(--amber)]">
            {name}
          </h3>
          {description && (
            <p className="text-sm text-[var(--fg-darker)] truncate">{description}</p>
          )}
        </div>
      </div>
    </div>
  );

  if (external) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className="block h-full" style={{ borderBottom: 'none' }}>
        {inner}
      </a>
    );
  }
  return (
    <Link to={link} className="block h-full" style={{ borderBottom: 'none' }}>
      {inner}
    </Link>
  );
};

export default RetroCard;
