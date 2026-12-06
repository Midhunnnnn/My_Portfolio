import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

export default function StorySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dotProgress, setDotProgress] = useState(0);
  const secRef = useRef(null);
  const cvRef = useRef(null);

  const chapters = PORTFOLIO.story;
  const currentChapter = chapters[activeIndex] || chapters[0];
  const yearDigits = currentChapter.year.split('');

  // 1. Time Tunnel Canvas Animation (paused when #about is offscreen)
  useEffect(() => {
    const cv = cvRef.current;
    const sec = secRef.current;
    if (!cv || !sec) return;
    const ctx = cv.getContext('2d');
    const root = document.documentElement;

    let W = 0, H = 0, dpr = 1, rgb = '26,24,24';
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth || 600;
      H = cv.clientHeight || 600;
      cv.width = W * dpr;
      cv.height = H * dpr;
    };

    const readRgb = () => {
      rgb = (getComputedStyle(root).getPropertyValue('--fg-rgb') || '26,24,24').trim();
    };

    readRgb();
    size();
    window.addEventListener('resize', size);

    const RINGS = 16, GAP = 340, FOCAL = 520, R = 620, TICKS = 60;
    const dust = Array.from({ length: 70 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 120 + Math.random() * 760,
      z: Math.random() * RINGS * GAP,
      s: 0.6 + Math.random() * 1.4
    }));

    let animId = 0;
    let t = 0;
    let inView = false;

    function renderTunnel() {
      if (!inView) {
        animId = 0;
        return;
      }
      t += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const cx = W * 0.5, cy = H * 0.55;
      const k = Math.min(W, H) / 900;
      const p = dotProgress;
      const camZ = p * (chapters.length - 1) * GAP * 1.6 + t * 18;
      const spin = -p * Math.PI * 1.5 - t * 0.02;
      const len = RINGS * GAP;
      ctx.lineCap = 'round';

      for (let i = 0; i < RINGS; i++) {
        const z = ((i * GAP - camZ) % len + len) % len + 60;
        const s = FOCAL / z * k;
        const fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);
        if (fog <= 0.01) continue;
        const rr = R * s;
        const rot = spin + i * 0.21;

        // ring
        ctx.strokeStyle = `rgba(${rgb},${(fog * 0.12).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, 1.2 * s);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();

        // dial ticks
        const T = W < 768 ? 36 : TICKS, every = T / 12;
        for (const hour of [false, true]) {
          const l = (hour ? 46 : 18) * s;
          ctx.beginPath();
          for (let j = 0; j < T; j++) {
            if ((j % every === 0) !== hour) continue;
            const a = rot + j / T * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
            ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l));
            ctx.lineTo(cx + c * rr, cy + d * rr);
          }
          ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? 0.3 : 0.14)).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, (hour ? 3 : 1.4) * s);
          ctx.stroke();
        }

        // clock hand
        const ha = rot * 3 + i;
        ctx.strokeStyle = `rgba(${rgb},${(fog * 0.16).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, 2 * s);
        if (rr < Math.min(W, H) * 0.45) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ha) * rr * 0.55, cy + Math.sin(ha) * rr * 0.55);
          ctx.stroke();
        }
      }

      // floating dust
      for (const q of dust) {
        const z = ((q.z - camZ * 1.1) % len + len) % len + 40;
        const s = FOCAL / z * k;
        const fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
        const a = q.a + spin * 0.3;
        ctx.fillStyle = `rgba(${rgb},${(fog * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(0.4, q.s * s * 2.2), 0, Math.PI * 2);
        ctx.fill();
      }

      if (inView) {
        animId = requestAnimationFrame(renderTunnel);
      } else {
        animId = 0;
      }
    }

    const startLoop = () => {
      if (!animId && inView) {
        readRgb();
        animId = requestAnimationFrame(renderTunnel);
      }
    };

    let io;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          if (inView) {
            startLoop();
          } else if (animId) {
            cancelAnimationFrame(animId);
            animId = 0;
          }
        },
        { threshold: 0 }
      );
      io.observe(sec);
    } else {
      inView = true;
      startLoop();
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (io) io.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [dotProgress]);

  // 2. Scroll-driven timeline tracking
  useEffect(() => {
    const handleScroll = () => {
      const sec = secRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const mid = window.innerHeight * 0.5;

      // check how far down we are through the section
      const top = rect.top;
      const height = rect.height;
      if (top <= mid && top + height >= mid) {
        const p = Math.max(0, Math.min(1, (mid - top) / (height - 200)));
        setDotProgress(p);

        // find which chapter is active
        const chapterItems = sec.querySelectorAll('.ch');
        chapterItems.forEach((ch, idx) => {
          const chRect = ch.getBoundingClientRect();
          if (chRect.top <= mid + 80 && chRect.bottom >= mid - 80) {
            setActiveIndex(idx);
          }
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className={`story ${activeIndex === 0 ? 'is-now' : ''}`} id="about" ref={secRef} data-ch={activeIndex}>
      <div className="story__amb" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i>
      </div>

      <div className="story__track">
        <div className="story__pin">
          <div className="shell story__stage">
            
            {/* The Left Clock Dial & Odometer */}
            <div className="story__clock">
              <canvas className="story__bg" ref={cvRef} aria-hidden="true"></canvas>
              <p className="eyebrow">My story</p>
              <h2 className="story__h" id="storyTitle">Let's go back in time.</h2>
              
              {/* Retro 4-digit roller odometer clock */}
              <div className="story__yr" aria-hidden="true">
                {yearDigits.map((digit, i) => (
                  <span className="dg" key={i}>
                    <span className="dg__c" style={{ '--d': digit }}>
                      <i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>
                    </span>
                  </span>
                ))}
              </div>

              <p className="story__when" aria-hidden="true">{currentChapter.when}</p>

              {/* Progress counter & bar */}
              <div className="story__meter" aria-hidden="true">
                <svg aria-hidden="true" focusable="false" className="story__rw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span className="story__count">{String(activeIndex + 1).padStart(2, '0')}</span>
                <span className="story__of">/ 05</span>
                <i className="story__bar">
                  <b style={{ width: `${((activeIndex + 1) / 5) * 100}%` }}></b>
                </i>
              </div>
            </div>

            {/* The Timeline Track & Chapters List */}
            <div className="story__line">
              <span className="story__rail" aria-hidden="true"></span>
              <span className="story__ttrack" aria-hidden="true">
                <span className="story__tail" style={{ height: `${dotProgress * 100}%` }}></span>
              </span>

              <ol className="story__list">
                {chapters.map((ch, idx) => (
                  <li 
                    key={idx} 
                    className={`ch ${idx === 0 ? 'ch--now' : ''} ${idx === activeIndex ? 'on' : ''}`}
                    data-y={ch.year}
                    data-when={ch.when}
                  >
                    <p className="ch__date">{ch.when}</p>
                    <div className="ch__body">
                      <h3>{ch.title}</h3>
                      <p className="ch__org">{ch.company}</p>
                      <p className="ch__p">{ch.description}</p>
                      <div className="ch__tags" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                        {ch.tags.map((t, ti) => (
                          <span 
                            key={ti} 
                            style={{ 
                              padding: '4px 10px', 
                              borderRadius: '999px', 
                              fontSize: '0.75rem', 
                              fontWeight: 600, 
                              background: 'var(--chip-bg)', 
                              border: '1px solid var(--chip-line)',
                              color: 'var(--foreground)'
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
