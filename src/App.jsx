import React, { useState, useLayoutEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import PageLoader from './components/PageLoader';
import Header from './components/Header';
import PullCord from './components/PullCord';
import HeroSection from './components/HeroSection';
import WorksSection from './components/WorksSection';
import StorySection from './components/StorySection';
import ContactFooter from './components/ContactFooter';
import InquiryModal from './components/InquiryModal';
import NavMenuModal from './components/NavMenuModal';
import AbilityCardModal from './components/AbilityCardModal';
import ProjectShowcaseModal from './components/ProjectShowcaseModal';
import DoorCursor from './components/DoorCursor';

export default function App() {
  const [mode, setMode] = useState(() => {
    try {
      const saved = localStorage.getItem('midhun-mode');
      if (saved) return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'dark';
    }
  });

  const [openedDoor, setOpenedDoor] = useState(null);
  const [entryMeta, setEntryMeta] = useState({ viaDoor: false });
  const [isDoorTransitioning, setIsDoorTransitioning] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [isAbilityCardOpen, setIsAbilityCardOpen] = useState(false);
  const worksRef = useRef(null);

  // Sync mode synchronously with DOM attribute so View Transitions snapshot captures the updated theme
  useLayoutEffect(() => {
    if (mode === 'dark') {
      document.documentElement.dataset.mode = 'dark';
    } else {
      delete document.documentElement.dataset.mode;
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', mode === 'dark' ? '#1A1818' : '#EEEAE6');
    }
    try {
      localStorage.setItem('midhun-mode', mode);
    } catch (e) {}
  }, [mode]);

  const toggleMode = useCallback(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (typeof document.startViewTransition === 'function' && !reduced) {
      try {
        document.startViewTransition(() => {
          flushSync(() => {
            setMode(prev => (prev === 'dark' ? 'light' : 'dark'));
          });
        });
        return;
      } catch (e) {
        // Fallback to direct state update if View Transition cannot run
      }
    }
    setMode(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleGoTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectDoor = useCallback((index, meta = { viaDoor: false }) => {
    setEntryMeta(prev => ({
      viaDoor: meta && typeof meta.viaDoor === 'boolean' ? meta.viaDoor : prev.viaDoor,
    }));
    setIsDoorTransitioning(false);
    setOpenedDoor(index);
  }, []);

  const handleRouteToDoor = useCallback((index) => {
    if (worksRef.current?.enterDoor) {
      worksRef.current.enterDoor(index);
      return;
    }
    handleSelectDoor(index, { viaDoor: false });
  }, [handleSelectDoor]);

  const handleStartCloseDoor = useCallback((currentIdx) => {
    if (entryMeta.viaDoor && worksRef.current?.playExit) {
      worksRef.current.playExit(currentIdx);
    }
  }, [entryMeta.viaDoor]);

  const handleCloseDoor = useCallback(() => {
    setOpenedDoor(null);
    setEntryMeta({ viaDoor: false });
  }, []);

  const hideChrome = openedDoor !== null || isDoorTransitioning;

  return (
    <div className="portfolio-app">
      {/* 1. Interactive Page Loader */}
      <PageLoader />

      {/* 2. Top Navigation Bar */}
      <Header 
        onOpenMenu={() => setIsNavMenuOpen(true)}
        onOpenContact={() => setIsInquiryOpen(true)}
        onSelectDoor={handleRouteToDoor}
        onGoTo={handleGoTo}
        isHidden={hideChrome}
      />

      {/* 3. Pull Cord Switch (Verlet rope physics + Light/Dark mode) */}
      <PullCord mode={mode} onToggleMode={toggleMode} isHidden={hideChrome} />

      {/* 4. Main Scroll Container */}
      <main id="main">
        {/* Section 1: Hero with Desk Flip Calendar, Liquid Reveal portrait */}
        <HeroSection 
          onOpenContact={() => setIsInquiryOpen(true)}
          onGoTo={handleGoTo}
          onOpenAbilityCard={() => setIsAbilityCardOpen(true)}
        />

        {/* Section 2: Works Wall with 4 3D Doors */}
        <WorksSection 
          ref={worksRef}
          onSelectDoor={handleSelectDoor}
          onTransitionChange={setIsDoorTransitioning}
        />

        {/* Section 3: My story - Time Travel Machine with 3D canvas tunnel & odometer clock */}
        <StorySection />
      </main>

      {/* 5. Contact Footer with Fitted Giant Typography */}
      <ContactFooter 
        onOpenContact={() => setIsInquiryOpen(true)}
        onGoTo={handleGoTo}
        onSelectDoor={handleRouteToDoor}
      />

      {/* 6. Custom Mouse Cursor over Doors */}
      <DoorCursor disabled={hideChrome} />

      {/* 7. Dialogs & Modals */}
      <InquiryModal 
        isOpen={isInquiryOpen} 
        onClose={() => setIsInquiryOpen(false)} 
      />

      <NavMenuModal 
        isOpen={isNavMenuOpen} 
        onClose={() => setIsNavMenuOpen(false)}
        onGoTo={handleGoTo}
        onSelectDoor={handleRouteToDoor}
        onOpenContact={() => {
          setIsNavMenuOpen(false);
          setIsInquiryOpen(true);
        }}
      />

      <AbilityCardModal 
        isOpen={isAbilityCardOpen} 
        onClose={() => setIsAbilityCardOpen(false)} 
      />

      <ProjectShowcaseModal 
        doorIndex={openedDoor}
        viaDoor={entryMeta.viaDoor}
        onStartClose={handleStartCloseDoor}
        onClose={handleCloseDoor}
        onSelectDoor={(idx) => setOpenedDoor(idx)}
      />
    </div>
  );
}
