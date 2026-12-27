import { useEffect } from 'react';
import { Career } from './components/Career';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Help } from './components/Help';
import { Hero } from './components/Hero';
import { Made } from './components/Made';
import { Now } from './components/Now';
import { OffHours } from './components/OffHours';
import { PrintCV } from './components/PrintCV';
import { SecretWindow } from './components/secret/SecretWindow';

export default function App() {
  // The page renders after load, so honor an incoming #hash (e.g. from 404.html).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <div className="screen-only">
        <Header />
        <main id="contenido" tabIndex={-1}>
          <Hero />
          <Now />
          <Help />
          <Made />
          <OffHours />
          <Career />
        </main>
        <Footer />
        <SecretWindow />
      </div>
      <PrintCV />
    </>
  );
}
