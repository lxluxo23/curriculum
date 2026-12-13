import React from 'react';
import CRTFrame from '../components/ui/CRTFrame';
import RetroHeader from '../components/ui/RetroHeader';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <CRTFrame>
      <RetroHeader />
      <div className="min-h-[calc(100vh-5rem)]">{children}</div>
    </CRTFrame>
  );
};

export default MainLayout;
