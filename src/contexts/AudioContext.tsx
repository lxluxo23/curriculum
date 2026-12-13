import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';

interface AudioCtxType {
  bgmOn: boolean;
  toggleBgm: () => void;
  startBgm: () => void;
  stopBgm: () => void;
  bgmVolume: number;
  setBgmVolume: (v: number) => void;
}

const AudioCtx = createContext<AudioCtxType | undefined>(undefined);

export const useAudio = () => {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
};

const STORAGE_KEY_ON = 'portfolio-bgm-on';
const STORAGE_KEY_VOL = 'portfolio-bgm-vol';

export const AudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bgmOn, setBgmOn] = useState(false);
  const [bgmVolume, setBgmVolumeState] = useState(0.25);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<Array<OscillatorNode | AudioBufferSourceNode>>([]);

  const ensureCtx = () => {
    if (!audioCtxRef.current) {
      const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return null;
      audioCtxRef.current = new Ctx();
    }
    return audioCtxRef.current;
  };

  const startBgm = () => {
    const ctx = ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (masterGainRef.current) return; // already running

    const master = ctx.createGain();
    master.gain.value = bgmVolume * 0.15; // overall low
    master.connect(ctx.destination);
    masterGainRef.current = master;

    // 1) low CRT hum (60Hz fundamental + 120Hz harmonic)
    const hum60 = ctx.createOscillator();
    hum60.type = 'sine';
    hum60.frequency.value = 60;
    const hum60Gain = ctx.createGain();
    hum60Gain.gain.value = 0.7;
    hum60.connect(hum60Gain).connect(master);
    hum60.start();
    nodesRef.current.push(hum60);

    const hum120 = ctx.createOscillator();
    hum120.type = 'sine';
    hum120.frequency.value = 120;
    const hum120Gain = ctx.createGain();
    hum120Gain.gain.value = 0.25;
    hum120.connect(hum120Gain).connect(master);
    hum120.start();
    nodesRef.current.push(hum120);

    // 2) ambient pad — slow sine sweep
    const pad = ctx.createOscillator();
    pad.type = 'sine';
    pad.frequency.value = 220;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 8;
    lfo.connect(lfoGain).connect(pad.frequency);
    lfo.start();
    nodesRef.current.push(lfo);
    const padGain = ctx.createGain();
    padGain.gain.value = 0.04;
    pad.connect(padGain).connect(master);
    pad.start();
    nodesRef.current.push(pad);

    // 3) soft pink-ish noise via brownian samples
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 300;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.07;
    noise.connect(noiseFilter).connect(noiseGain).connect(master);
    noise.start();
    nodesRef.current.push(noise);
  };

  const stopBgm = () => {
    nodesRef.current.forEach(n => {
      try { (n as OscillatorNode).stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    nodesRef.current = [];
    if (masterGainRef.current) {
      try { masterGainRef.current.disconnect(); } catch {}
      masterGainRef.current = null;
    }
  };

  const toggleBgm = () => {
    if (bgmOn) {
      stopBgm();
      setBgmOn(false);
      try { localStorage.setItem(STORAGE_KEY_ON, 'false'); } catch {}
    } else {
      startBgm();
      setBgmOn(true);
      try { localStorage.setItem(STORAGE_KEY_ON, 'true'); } catch {}
    }
  };

  const setBgmVolume = (v: number) => {
    setBgmVolumeState(v);
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = v * 0.15;
    }
    try { localStorage.setItem(STORAGE_KEY_VOL, String(v)); } catch {}
  };

  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY_VOL);
      if (v) setBgmVolumeState(Math.max(0, Math.min(1, parseFloat(v))));
    } catch {}
  }, []);

  useEffect(() => {
    return () => stopBgm();
  }, []);

  return (
    <AudioCtx.Provider value={{ bgmOn, toggleBgm, startBgm, stopBgm, bgmVolume, setBgmVolume }}>
      {children}
    </AudioCtx.Provider>
  );
};
