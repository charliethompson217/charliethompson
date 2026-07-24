import './App.css';
import { useEffect, useState } from 'react';

import Footer from './Footer';
import Home from './Home';
import Navbar from './Navbar';

const sectionIds = ['home', 'projects', 'resume', 'contact'] as const;
type SectionId = (typeof sectionIds)[number];

const legacyRoutes: Partial<Record<string, SectionId>> = {
  '/home': 'home',
  '/projects': 'projects',
  '/resume': 'resume',
  '/contact': 'contact',
};

function sectionFromLocation(): SectionId {
  const hash = window.location.hash.slice(1);
  return sectionIds.find((sectionId) => sectionId === hash)
    ?? legacyRoutes[window.location.pathname]
    ?? 'home';
}

function App() {
  const [activeSection, setActiveSection] = useState(sectionFromLocation);

  useEffect(() => {
    const legacySection = legacyRoutes[window.location.pathname];
    const initialSection = legacySection || sectionFromLocation();
    let animationFrame: number | undefined;
    let initializing = true;

    if (legacySection) {
      window.history.replaceState(
        window.history.state,
        '',
        `/${window.location.search}#${legacySection}`,
      );
    }

    const updateActiveSection = () => {
      if (initializing) {
        return;
      }

      const navbarHeight = document.querySelector<HTMLElement>('.navbar')?.offsetHeight || 0;
      const marker = window.scrollY + navbarHeight + Math.min(window.innerHeight * 0.3, 200);
      const atPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let nextSection: SectionId = sectionIds[0];

      if (atPageBottom) {
        nextSection = sectionIds[sectionIds.length - 1];
      } else {
        sectionIds.forEach((sectionId) => {
          const section = document.getElementById(sectionId);
          if (section && section.offsetTop <= marker) {
            nextSection = sectionId;
          }
        });
      }

      setActiveSection(nextSection);

      if (window.location.hash !== `#${nextSection}`) {
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${window.location.search}#${nextSection}`,
        );
      }
    };

    const handleScroll = () => {
      if (animationFrame !== undefined) {
        window.cancelAnimationFrame(animationFrame);
      }
      animationFrame = window.requestAnimationFrame(updateActiveSection);
    };

    const handleHashChange = () => {
      const section = sectionFromLocation();
      setActiveSection(section);
      document.getElementById(section)?.scrollIntoView();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    window.addEventListener('hashchange', handleHashChange);

    animationFrame = window.requestAnimationFrame(() => {
      document.getElementById(initialSection)?.scrollIntoView({ behavior: 'instant' });
      initializing = false;
      updateActiveSection();
    });

    return () => {
      if (animationFrame !== undefined) {
        window.cancelAnimationFrame(animationFrame);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="App">
      <Navbar activeSection={activeSection} />
      <div className="Body">
        <Home />
      </div>
      <Footer />
    </div>
  );
}

export default App;
