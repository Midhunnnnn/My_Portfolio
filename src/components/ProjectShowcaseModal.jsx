import React, { useEffect, useRef, useState, useCallback } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

export default function ProjectShowcaseModal({
  doorIndex,
  viaDoor = false,
  onStartClose,
  onClose,
  onSelectDoor,
}) {
  const isOpen = doorIndex !== null && doorIndex !== undefined && doorIndex >= 0;
  const [phase, setPhase] = useState('entering');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const modalRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isClosingRef = useRef(false);

  const handleRequestClose = useCallback(() => {
    if (!isOpen || isClosingRef.current) return;
    isClosingRef.current = true;
    setPhase('closing');
    onStartClose?.(doorIndex);

    const duration = viaDoor ? 200 : 200;
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      isClosingRef.current = false;
      onClose?.();
    }, duration);
  }, [isOpen, doorIndex, viaDoor, onStartClose, onClose]);

  useEffect(() => {
    if (!isOpen) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      isClosingRef.current = false;
      setPhase('entering');
      return;
    }

    isClosingRef.current = false;
    setPhase('entering');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (!isClosingRef.current) {
          setPhase('lit');
        }
      });
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, handleRequestClose]);

  useEffect(() => {
    setIframeLoaded(false);
    if (isOpen && modalRef.current) {
      modalRef.current.scrollTop = 0;
    }
  }, [isOpen, doorIndex]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const currentDoor = PORTFOLIO.doors[doorIndex] || PORTFOLIO.doors[0];
  const modeClass = viaDoor ? 'from-door' : 'from-direct';
  const phaseClass = phase === 'lit' ? 'lit' : phase === 'closing' ? 'closing' : '';

  return (
    <div
      className={`roomv ${modeClass} ${phaseClass}`}
      id="wallv"
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${currentDoor.plate} showcase`}
    >
      {/* Warm interior glow that dissolves as you step inside the room */}
      <div className="roomv__glow" aria-hidden="true" />

      {/* Floating Top Navigation Pill */}
      <div
        className="roomv__navpill"
        style={{
          position: 'fixed',
          top: '1rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '6px 10px',
          width: 'max-content',
          maxWidth: 'calc(100vw - 1.5rem)',
          background: 'var(--chip-bg-h)',
          WebkitBackdropFilter: 'blur(16px)',
          backdropFilter: 'blur(16px)',
          padding: '7px 14px',
          borderRadius: '999px',
          border: '1px solid var(--chip-line)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
        }}
      >
        <button
          onClick={handleRequestClose}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            color: 'var(--foreground)',
            font: 'inherit',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ← Exit doorway
        </button>

        <span style={{ opacity: 0.3 }} aria-hidden="true">|</span>

        {PORTFOLIO.doors.map((d, idx) => (
          <button
            key={d.id}
            onClick={() => onSelectDoor(idx)}
            style={{
              background: idx === doorIndex ? 'var(--btn-bg)' : 'none',
              color: idx === doorIndex ? 'var(--btn-fg)' : 'var(--foreground)',
              border: 'none',
              borderRadius: '999px',
              padding: '4px 12px',
              font: 'inherit',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {d.plate}
          </button>
        ))}

        {currentDoor.externalUrl && iframeLoaded && (
          <>
            <span style={{ opacity: 0.3 }} aria-hidden="true">|</span>
            <a
              href={currentDoor.externalHomeUrl || currentDoor.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="roomv__extlink"
            >
              Open full site <span aria-hidden="true">↗</span>
            </a>
          </>
        )}
      </div>

      {/* Room Content: External Gallery Portal OR Project Showcase */}
      {currentDoor.externalUrl ? (
        <div className="roomv__ext">
          <div className={`roomv__extload ${iframeLoaded ? 'hide' : ''}`}>
            <span
              style={{
                padding: '5px 14px',
                borderRadius: '999px',
                background: currentDoor.color,
                color: '#E8E4E0',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              {currentDoor.plate}
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, margin: 0 }}>
              Opening Midhun Pencil Portraits…
            </h2>
            <div className="roomv__extbar" aria-hidden="true">
              <i />
            </div>
            <a
              href={currentDoor.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sf__ghost"
              style={{ marginTop: '0.5rem', height: '2.6rem', fontSize: '0.85rem' }}
            >
              Open in new tab ↗
            </a>
          </div>
          <iframe
            className={`roomv__iframe ${iframeLoaded ? 'loaded' : ''}`}
            src={currentDoor.externalUrl}
            title="Midhun Pencil Portraits Gallery"
            onLoad={() => setIframeLoaded(true)}
            allow="fullscreen"
          />
        </div>
      ) : (
        <div className="roomv__in">
          <div className="shell roomv__swap" key={currentDoor.id} style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                background: currentDoor.color,
                color: '#E8E4E0',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                display: 'inline-block',
                marginBottom: '1rem',
              }}
            >
              Door #{doorIndex + 1} • {currentDoor.plate}
            </span>
            <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, letterSpacing: '-0.03em', margin: '0 0 1rem 0' }}>
              {currentDoor.headline}
            </h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '640px', margin: '0 auto', lineHeight: 1.5 }}>
              {currentDoor.subheadline}
            </p>
          </div>

          {/* Highlights Checklist */}
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: '20px',
              padding: '24px 32px',
              marginBottom: '3rem',
              border: '1px solid var(--line)',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 16px 0' }}>
              Specialized Core Capabilities
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              {currentDoor.highlights.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem', color: 'var(--foreground)' }}>
                  <span style={{ color: '#22c55e', fontWeight: 800 }}>✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Project Cards inside this Room */}
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 1.5rem 0' }}>
            Featured Implementations
          </h2>

          <div style={{ display: 'grid', gap: '2rem' }}>
            {currentDoor.projects.map((proj) => (
              <article
                key={proj.id}
                style={{
                  background: 'var(--panel)',
                  borderRadius: '24px',
                  border: '1px solid var(--line)',
                  padding: '32px',
                  boxShadow: '0 10px 40px -10px rgba(0,0,0,0.06)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {proj.category} • {proj.period}
                    </span>
                    <h3 style={{ fontSize: '2rem', fontWeight: 900, margin: '4px 0 0 0', letterSpacing: '-0.02em' }}>
                      {proj.title}
                    </h3>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <a
                      href={`mailto:${PORTFOLIO.email}?subject=Inquiry regarding ${proj.title}`}
                      className="sf__btn"
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Inquire Code
                    </a>
                  </div>
                </div>

                <p style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--muted)', marginBottom: '20px' }}>
                  {proj.description}
                </p>

                {/* Key Features List */}
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)', margin: '0 0 10px 0' }}>
                    Key Features &amp; Architecture:
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '6px', fontSize: '0.95rem' }}>
                    {proj.features.map((feat, fi) => (
                      <li key={fi}>{feat}</li>
                    ))}
                  </ul>
                </div>

                {/* Tech Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--muted)' }}>Tech Stack:</span>
                  {proj.tech.map((t, ti) => (
                    <span
                      key={ti}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: 'var(--chip-bg)',
                        border: '1px solid var(--chip-line)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: 'var(--foreground)',
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Back Button */}
          <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <button className="sf__btn" onClick={handleRequestClose} style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}>
              ← Return to Main Wall
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
