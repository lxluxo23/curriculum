import React from 'react';

interface WavyTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const WavyText: React.FC<WavyTextProps> = ({ text, className = '', delay = 0.08 }) => {
  return (
    <span className={className}>
      {text.split('').map((letter, i) => (
        <span
          key={i}
          className="wavy"
          style={{ animationDelay: `${i * delay}s` }}
        >
          {letter === ' ' ? ' ' : letter}
        </span>
      ))}
    </span>
  );
};

export default WavyText;
