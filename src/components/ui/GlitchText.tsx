import React from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
}

const GlitchText: React.FC<GlitchTextProps> = ({ text, className = '', as: Tag = 'h1' }) => {
  return (
    <Tag className={`glitch ${className}`} data-text={text}>
      {text}
    </Tag>
  );
};

export default GlitchText;
