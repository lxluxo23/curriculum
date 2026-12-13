import React, { useState } from 'react';
import WavyText from './WavyText';
import { BIRTH_DATE, calculateAge } from '../../utils/age';

const messages = [
  '¡Bienvenido a mi underground! Click para más.',
  'Type `help` en el terminal para ver comandos.',
  'He compilado este sitio con cariño y un poco de café.',
  'Spring Boot enjoyer • Backend-first developer.',
  'PSA: el Konami code hace algo. Pruébalo.',
  'Stack que más uso: Java + Spring + Angular.',
  'En busca de oportunidades remotas o en Chile.',
  'Talca → cualquier lugar del mundo (remote-friendly).',
  '$ whoami → Luis Esteban Céspedes Sepulveda',
  'cat /etc/skills | grep -i backend',
  'Si llegaste aquí, pásate también por mi GitHub.',
];

interface CharacterCardProps {
  initials?: string;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ initials = 'LC' }) => {
  const [index, setIndex] = useState(0);

  const next = () => {
    let n = Math.floor(Math.random() * messages.length);
    if (n === index) n = (n + 1) % messages.length;
    setIndex(n);
  };

  return (
    <div className="grid gap-4 items-start" style={{ gridTemplateColumns: '5rem 1fr' }}>
      <div
        className="aspect-square flex items-center justify-center pixel-border-bright relative"
        style={{
          background:
            'repeating-linear-gradient(45deg, var(--bg-soft) 0 6px, var(--bg-deep) 6px 12px)',
        }}
      >
        <div className="absolute inset-1 flex items-center justify-center bg-[var(--bg-deep)] border border-[var(--border-bright)]">
          <span className="display-font text-xl text-[var(--fg)]" style={{ textShadow: '0 0 10px var(--fg)' }}>
            {initials}
          </span>
        </div>
        <span
          className="absolute -top-2 -right-2 display-font text-[8px] px-1.5 py-0.5 bg-[var(--amber)] text-[var(--bg-deep)]"
        >
          LV.{calculateAge(BIRTH_DATE)}
        </span>
      </div>

      <button
        onClick={next}
        className="relative text-left p-4 pixel-border min-h-[5rem] w-full"
        style={{
          background:
            'linear-gradient(transparent, rgba(0,255,136,0.06)) 0 50px no-repeat var(--bg-soft)',
        }}
      >
        <svg
          className="absolute -left-3 top-4 w-3.5 h-3.5"
          viewBox="0 0 32 32"
          fill="var(--fg-darker)"
        >
          <path d="M20.697 24L9.303 16.003 20.697 8z" />
        </svg>
        <div className="flex justify-between items-center mb-2">
          <span className="display-font text-[10px] text-[var(--amber)]">LUIS</span>
          <span className="display-font text-[10px] text-[var(--fg-darker)] animate-pulse">▼</span>
        </div>
        <p className="font-bold text-[var(--fg)] leading-snug">
          <WavyText text={messages[index]} delay={0.02} />
        </p>
      </button>
    </div>
  );
};

export default CharacterCard;
