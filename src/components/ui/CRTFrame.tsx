import React from 'react';

interface CRTFrameProps {
  children: React.ReactNode;
}

const CRTFrame: React.FC<CRTFrameProps> = ({ children }) => {
  return (
    <div className="min-h-screen relative">
      <div className="crt-polka" />
      <div className="crt-vignette" />
      <div className="crt-scanlines" />
      <div className="crt-flicker" />
      <div className="crt-glow" />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default CRTFrame;
