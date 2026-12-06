import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

export default function AbilityCardModal({ isOpen, onClose }) {
  const [rotX, setRotX] = useState(0);
  const [rotY, setRotY] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = (e.clientX - cx) / (r.width / 2);
    const dy = (e.clientY - cy) / (r.height / 2);
    setRotY(dx * 18);
    setRotX(-dy * 18);
  };

  const handleMouseLeave = () => {
    setRotX(0);
    setRotY(0);
  };

  const lightX = Math.max(0, Math.min(100, (rotY + 18) * 2.77));
  const lightY = Math.max(0, Math.min(100, (-rotX + 18) * 2.77));
  const sheenShift = (rotY / 18) * 28;

  const goldSurfaceBg = `
    linear-gradient(
      ${128 + rotY * 0.9}deg,
      #7c5615 0%,
      #b5862a 14%,
      #e2be5c 30%,
      #fbf0b2 46%,
      #f0d06f 54%,
      #c59432 72%,
      #8e641b 88%,
      #5e3e0c 100%
    )
  `;

  const brushedGrain =
    'repeating-linear-gradient(106deg, rgba(255,249,214,0.05) 0px, rgba(255,249,214,0.05) 1px, rgba(64,40,6,0.045) 1px, rgba(64,40,6,0.045) 3px)';

  return (
    <div
      className="holo on"
      id="holo"
      role="dialog"
      aria-modal="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background:
          'radial-gradient(55% 48% at 50% 48%, rgba(168, 120, 36, 0.22) 0%, rgba(28, 20, 10, 0.88) 56%, #050404 100%)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        className="holo__x"
        id="holoClose"
        onClick={onClose}
        aria-label="Close dialog"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="16" height="16">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
        <span>Close</span>
      </button>

      <div
        className="holo__wrap"
        style={{
          position: 'relative',
          zIndex: 10,
          perspective: '1200px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm ambient gold aura behind the card */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-10%',
            borderRadius: '40px',
            background:
              'radial-gradient(56% 48% at 50% 46%, rgba(242, 198, 92, 0.36), rgba(165, 112, 32, 0.14) 52%, transparent 74%)',
            filter: 'blur(24px)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        {/* 3D Tilted Realistic Gold Ability Card */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => setFlipped(!flipped)}
          style={{
            width: 'min(380px, 86vw)',
            height: '560px',
            borderRadius: '24px',
            cursor: 'pointer',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotX}deg) rotateY(${rotY + (flipped ? 180 : 0)}deg)`,
            transition: 'transform 0.12s ease-out, box-shadow 0.2s ease',
            position: 'relative',
            zIndex: 1,
            boxShadow:
              '0 34px 80px -18px rgba(0, 0, 0, 0.85), 0 12px 32px -12px rgba(212, 162, 54, 0.35), 0 0 0 1px rgba(255, 238, 175, 0.45)',
          }}
        >
          {/* FRONT FACE */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '24px',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: `${brushedGrain}, ${goldSurfaceBg}`,
              border: '2px solid rgba(255, 240, 178, 0.72)',
              boxShadow:
                'inset 0 2px 3px rgba(255, 250, 220, 0.82), inset 0 -4px 10px rgba(78, 48, 8, 0.65), inset 0 0 30px rgba(96, 62, 12, 0.35)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '24px',
              color: '#231606',
            }}
          >
            {/* Inner filigree / beveled frame line */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '8px',
                borderRadius: '18px',
                border: '1px solid rgba(94, 61, 12, 0.28)',
                boxShadow: 'inset 0 1px 0 rgba(255, 248, 210, 0.55)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />

            {/* Dynamic specular metallic sheen */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255, 252, 232, 0.58) 0%, rgba(255, 231, 146, 0.24) 28%, rgba(180, 126, 26, 0.08) 54%, transparent 78%)`,
                mixBlendMode: 'soft-light',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            />

            {/* Diagonal polished gold light band */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '-20% -60%',
                transform: `translate3d(${sheenShift}%, 0, 0) rotate(18deg)`,
                background:
                  'linear-gradient(90deg, transparent 32%, rgba(255, 252, 232, 0.32) 48%, rgba(255, 255, 245, 0.55) 50%, rgba(255, 245, 196, 0.22) 53%, transparent 68%)',
                mixBlendMode: 'overlay',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            />

            {/* Card Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 3 }}>
              <div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.14em',
                    color: '#4a310a',
                    fontWeight: 800,
                    textShadow: '0 1px 0 rgba(255, 245, 200, 0.55)',
                  }}
                >
                  Ability Card • AI Full Stack
                </span>
                <h3
                  style={{
                    fontSize: '1.65rem',
                    fontWeight: 900,
                    margin: '4px 0 0 0',
                    letterSpacing: '-0.02em',
                    color: '#1f1304',
                    textShadow: '0 1px 0 rgba(255, 245, 198, 0.55)',
                  }}
                >
                  {PORTFOLIO.name}
                </h3>
              </div>
              <div
                style={{
                  background: 'linear-gradient(180deg, #3a260a 0%, #1d1204 100%)',
                  color: '#f8df88',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  border: '1px solid rgba(255, 232, 148, 0.55)',
                  boxShadow: '0 4px 10px rgba(62, 38, 6, 0.35), inset 0 1px 0 rgba(255, 242, 184, 0.25)',
                }}
              >
                LEVEL 95
              </div>
            </div>

            {/* Portrait inside Gold Bezel */}
            <div
              style={{
                margin: '10px auto',
                width: '182px',
                height: '182px',
                borderRadius: '50%',
                padding: '5px',
                background:
                  'linear-gradient(145deg, #fff4be 0%, #d4a138 35%, #6d4a10 70%, #f5d87a 100%)',
                boxShadow:
                  '0 14px 28px rgba(58, 36, 6, 0.45), inset 0 1px 2px rgba(255, 250, 224, 0.8)',
                position: 'relative',
                zIndex: 3,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: '#1c150c',
                  boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.65)',
                }}
              >
                <img
                  src="/portrait_color.png"
                  alt="Midhunraj RS"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>

            {/* Core Stats Bars */}
            <div style={{ position: 'relative', zIndex: 3 }}>
              {[
                { label: 'React Frontend - AI Assisted', val: 95 },
                { label: 'Creative Design & Portrait Drawing', val: 96 },
                { label: 'Fullstack (Backend - Node.js & API)', val: 92 },
                { label: 'Databases (SQL/NoSQL)', val: 89 },
              ].map((stat) => (
                <div key={stat.label} style={{ marginBottom: '9px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: '#2a1a06',
                      textShadow: '0 1px 0 rgba(255, 245, 200, 0.4)',
                    }}
                  >
                    <span>{stat.label}</span>
                    <span>{stat.val} / 100</span>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      borderRadius: '999px',
                      background: 'rgba(46, 28, 5, 0.28)',
                      boxShadow: 'inset 0 1px 2px rgba(42, 24, 4, 0.45)',
                      marginTop: '3px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${stat.val}%`,
                        height: '100%',
                        background:
                          'linear-gradient(90deg, #3b2609 0%, #6b4814 55%, #231504 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 232, 152, 0.35)',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                textAlign: 'center',
                fontSize: '0.74rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#462e09',
                textShadow: '0 1px 0 rgba(255, 245, 198, 0.45)',
                position: 'relative',
                zIndex: 3,
              }}
            >
              Click card to flip
            </div>
          </div>

          {/* BACK FACE */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '24px',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background:
                'repeating-linear-gradient(106deg, rgba(255,244,196,0.035) 0px, rgba(255,244,196,0.035) 1px, rgba(0,0,0,0.08) 1px, rgba(0,0,0,0.08) 3px), linear-gradient(145deg, #2d1f0a 0%, #1a1206 48%, #36250c 100%)',
              border: '2px solid rgba(236, 196, 98, 0.65)',
              boxShadow:
                'inset 0 2px 3px rgba(255, 238, 174, 0.35), inset 0 -4px 12px rgba(0, 0, 0, 0.75)',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              color: '#f8e4a0',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '8px',
                borderRadius: '18px',
                border: '1px solid rgba(238, 198, 102, 0.28)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 2 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: '#d9b153',
                  fontWeight: 700,
                }}
              >
                Credentials &amp; Education
              </span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '6px 0 18px 0', color: '#fff1bc' }}>
                Academic Background
              </h3>

              <div style={{ display: 'grid', gap: '14px', fontSize: '0.85rem' }}>
                <div
                  style={{
                    padding: '13px 14px',
                    background: 'linear-gradient(135deg, rgba(232, 186, 78, 0.14), rgba(112, 76, 18, 0.12))',
                    borderRadius: '12px',
                    border: '1px solid rgba(236, 196, 98, 0.3)',
                  }}
                >
                  <p style={{ fontWeight: 700, margin: '0 0 4px 0', color: '#fff0b8' }}>
                    B.Tech in Information Technology
                  </p>
                  <p style={{ margin: 0, color: '#d4b46a', fontSize: '0.8rem' }}>
                    Government Engineering College, Barton Hill (2021 – 2024)
                  </p>
                </div>

                <div
                  style={{
                    padding: '13px 14px',
                    background: 'linear-gradient(135deg, rgba(232, 186, 78, 0.14), rgba(112, 76, 18, 0.12))',
                    borderRadius: '12px',
                    border: '1px solid rgba(236, 196, 98, 0.3)',
                  }}
                >
                  <p style={{ fontWeight: 700, margin: '0 0 4px 0', color: '#fff0b8' }}>
                    Diploma in Instrumentation
                  </p>
                  <p style={{ margin: 0, color: '#d4b46a', fontSize: '0.8rem' }}>
                    Government Polytechnic College, Neyyattinkara (2021 – 2023)
                  </p>
                </div>

                <div
                  style={{
                    padding: '13px 14px',
                    background: 'linear-gradient(135deg, rgba(232, 186, 78, 0.14), rgba(112, 76, 18, 0.12))',
                    borderRadius: '12px',
                    border: '1px solid rgba(236, 196, 98, 0.3)',
                  }}
                >
                  <p style={{ fontWeight: 700, margin: '0 0 4px 0', color: '#fff0b8' }}>
                    Industry Experience
                  </p>
                  <p style={{ margin: 0, color: '#d4b46a', fontSize: '0.8rem' }}>
                    AI Full Stack Developer Intern – Eayila Consulting
                  </p>
                </div>
              </div>
            </div>

            <div style={{ position: 'relative', zIndex: 2 }}>
              <p style={{ fontSize: '0.75rem', color: '#d4b46a', textAlign: 'center', margin: '0 0 8px 0' }}>
                Location: {PORTFOLIO.location}
              </p>
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#d9b153',
                }}
              >
                Click card to flip back
              </div>
            </div>
          </div>
        </div>

        <p style={{ color: '#f3d98b', fontSize: '0.85rem', marginTop: '18px', opacity: 0.9 }}>
          Move mouse to inspect 3D gold foil reflection
        </p>
      </div>
    </div>
  );
}
