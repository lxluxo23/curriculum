import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../../contexts/AudioContext';

const BgmToggle: React.FC = () => {
  const { bgmOn, toggleBgm } = useAudio();
  return (
    <button
      onClick={toggleBgm}
      aria-label={bgmOn ? 'Mute ambient' : 'Play ambient'}
      title={bgmOn ? 'Mute CRT ambient (BGM)' : 'Play CRT ambient (BGM)'}
      className="flex items-center gap-1.5 text-[var(--fg-dim)] hover:text-[var(--amber)] transition-colors"
      style={{ borderBottom: 'none' }}
    >
      {bgmOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      <span className="display-font text-[9px] hidden md:inline">
        {bgmOn ? 'on' : 'off'}
      </span>
    </button>
  );
};

export default BgmToggle;
