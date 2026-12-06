import React, { useEffect, useRef } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

export default function HeroSection({ onOpenContact, onGoTo, onOpenAbilityCard }) {
  const figRef = useRef(null);
  const canvasRef = useRef(null);
  const baseImgRef = useRef(null);
  const calRef = useRef(null);

  // 1. Flip Calendar effect
  useEffect(() => {
    const cal = calRef.current;
    if (!cal) return;

    const SKILLS = PORTFOLIO.skills;
    const HOLD = 1800, FLIP = 1200;
    const body = cal.querySelector('.cal__body');
    const leaf = cal.querySelector('.cal__leaf');
    const under = cal.querySelector('[data-under]');
    const face = cal.querySelector('.cal__face');
    const measure = cal.querySelector('.cal__measure');
    const rings = cal.querySelector('.cal__rings');
    const n = SKILLS.length;
    let i = 0, timer = 0, flipping = false;

    const paint = (page, k) => {
      const word = page.querySelector('.cal__word');
      const no = page.querySelector('.cal__no');
      if (word) word.textContent = SKILLS[k];
      if (no) no.textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    };

    paint(face, 0);
    paint(under, 1);

    function fit() {
      cal.style.fontSize = '';
      const fs = parseFloat(getComputedStyle(cal).fontSize) || 16;
      let max = 0;
      for (const w of SKILLS) {
        measure.textContent = w;
        max = Math.max(max, measure.getBoundingClientRect().width);
      }
      const wEm = max / fs + 0.8 + 0.06;
      body.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
      cal.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
      
      const parentH1 = cal.closest('.h1');
      if (parentH1) {
        const avail = parentH1.getBoundingClientRect().width - fs * 0.25;
        const need = wEm * fs;
        if (need > avail && avail > 0) {
          cal.style.fontSize = (fs * avail / need).toFixed(2) + 'px';
        }
      }

      const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
      rings.innerHTML = '<i></i>'.repeat(count);
      cal.querySelectorAll('.cal__holes').forEach(h => {
        h.innerHTML = '<i></i>'.repeat(count);
      });
    }

    fit();
    const resizeHandler = () => fit();
    window.addEventListener('resize', resizeHandler);

    function flip() {
      if (document.hidden) {
        timer = setTimeout(flip, 600);
        return;
      }
      flipping = true;
      const next = (i + 1) % n;

      const timing = { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' };
      
      face.animate([
        { opacity: 1 },
        { opacity: 1, offset: 0.285 },
        { opacity: 0, offset: 0.295 },
        { opacity: 0 }
      ], { duration: FLIP, easing: 'linear', fill: 'forwards' });

      const rear = leaf.querySelector('.cal__rear');
      if (rear) {
        rear.animate([
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.02)', offset: 0.29 },
          { filter: 'brightness(.96)', offset: 0.45 },
          { filter: 'brightness(.9)' }
        ], { duration: FLIP, easing: 'linear', fill: 'forwards' });
      }

      const a = leaf.animate([
        { transform: 'translateZ(.004em) rotateX(0deg)' },
        { transform: 'translateZ(.004em) rotateX(352deg)' }
      ], timing);

      const faceShade = face.querySelector('.cal__shade');
      if (faceShade) {
        faceShade.animate([
          { opacity: 0 },
          { opacity: 0.45, offset: 0.2 },
          { opacity: 0, offset: 0.275 },
          { opacity: 0 }
        ], { duration: FLIP, easing: 'linear', fill: 'forwards' });
      }

      const underShade = under.querySelector('.cal__shade');
      if (underShade) {
        underShade.animate([
          { opacity: 0.7 },
          { opacity: 0 }
        ], { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
      }

      a.onfinish = () => {
        i = next;
        paint(face, i);
        leaf.getAnimations({ subtree: true }).forEach(x => x.cancel());
        cal.querySelectorAll('.cal__shade').forEach(sh => sh.getAnimations().forEach(x => x.cancel()));
        paint(under, (i + 1) % n);
        flipping = false;
        timer = setTimeout(flip, HOLD);
      };
    }

    timer = setTimeout(flip, 1200);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', resizeHandler);
    };
  }, []);

  // 2. Liquid Reveal portrait effect
  useEffect(() => {
    const stage = figRef.current;
    const canvas = canvasRef.current;
    const base = baseImgRef.current;
    if (!stage || !canvas || !base) return;

    if (window.matchMedia('(max-width: 1023.98px), (hover: none)').matches) {
      canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mk = () => {
      const c = document.createElement('canvas');
      return [c, c.getContext('2d')];
    };
    const [bwC, bwX] = mk(), [colC, colX] = mk(), [mask, mX] = mk(), [tmp, tX] = mk();
    const bwImg = new Image(), colImg = new Image();
    bwImg.src = '/portrait_base.png';
    colImg.src = '/portrait_color.png';

    let W = 1, H = 1;
    const brushRadius = 143;
    let radius = brushRadius * dpr;
    const points = [];
    let last = null, idle = 999, running = false, showing = false;

    function fitDraw(x, img) {
      x.clearRect(0, 0, W, H);
      if (!img.naturalWidth) return;
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      x.drawImage(img, (W - dw) / 2, H - dh, dw, dh);
    }

    function measure() {
      const r = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      for (const c of [canvas, bwC, colC, mask, tmp]) {
        c.width = W;
        c.height = H;
      }
      radius = brushRadius * dpr;
      fitDraw(bwX, bwImg);
      fitDraw(colX, colImg);
      hide();
    }

    bwImg.onload = () => fitDraw(bwX, bwImg);
    colImg.onload = () => fitDraw(colX, colImg);

    function stamp(x, y) {
      const g = mX.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.55, 'rgba(255,255,255,.82)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      mX.globalCompositeOperation = 'source-over';
      mX.fillStyle = g;
      mX.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function render() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bwC, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(mask, 0, 0);
      tX.globalCompositeOperation = 'source-over';
      tX.clearRect(0, 0, W, H);
      tX.drawImage(colC, 0, 0);
      tX.globalCompositeOperation = 'destination-in';
      tX.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(tmp, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }

    function show() {
      if (!showing) {
        showing = true;
        render();
        base.style.visibility = 'hidden';
      }
    }

    function hide() {
      showing = false;
      base.style.visibility = '';
      ctx.clearRect(0, 0, W, H);
      mX.clearRect(0, 0, W, H);
    }

    function frame() {
      const drawing = points.length > 0;
      if (drawing) idle = 0; else idle++;
      if (idle >= 120) {
        hide();
        running = false;
        return;
      }
      const decay = 0.016;
      const fade = drawing ? decay : Math.min(decay + idle * 0.004, 0.5);
      mX.globalCompositeOperation = 'destination-out';
      mX.fillStyle = `rgba(0,0,0,${fade})`;
      mX.fillRect(0, 0, W, H);
      if (drawing) {
        for (const p of points) stamp(p.x, p.y);
        points.length = 0;
      }
      render();
      show();
      requestAnimationFrame(frame);
    }

    const onPointerMove = e => {
      if (!colImg.naturalWidth || !bwImg.naturalWidth) return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
      if (x < -radius || y < -radius || x > W + radius || y > H + radius) {
        last = null;
        return;
      }
      if (last) {
        const dx = x - last.x, dy = y - last.y, dist = Math.hypot(dx, dy);
        const step = Math.max(radius * 0.3, 1), n = Math.min(Math.ceil(dist / step), 60);
        for (let idx = 1; idx <= n; idx++) {
          points.push({ x: last.x + dx * idx / n, y: last.y + dy * idx / n });
        }
      } else {
        points.push({ x, y });
      }
      last = { x, y };
      if (!running) {
        running = true;
        idle = 0;
        requestAnimationFrame(frame);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    measure();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
    };
  }, []);

  return (
    <section className="hero" id="home">
      <div className="hero__vig" aria-hidden="true"></div>

      <div className="hero__stage">
        <div className="fig" id="fig" ref={figRef}>
          <img 
            id="figBase" 
            ref={baseImgRef} 
            src="/portrait_base.png" 
            alt="Midhunraj RS - AI Full Stack Developer" 
            loading="eager"
            decoding="async"
          />
          <canvas id="figCanvas" ref={canvasRef} aria-hidden="true"></canvas>
          <button 
            className="fig__card" 
            id="holoOpen" 
            aria-haspopup="dialog" 
            aria-controls="holo"
            onClick={onOpenAbilityCard}
          >
            My ability card
          </button>
        </div>
      </div>

      <div className="shell hero__content">
        <div className="hero__left">
          <a
            className="pill pill--latest rv"
            style={{ '--d': '200ms', alignSelf: 'flex-start' }}
            href={PORTFOLIO.latestProjectUrl || '#'}
            target={PORTFOLIO.latestProjectUrl && PORTFOLIO.latestProjectUrl !== '#' ? '_blank' : undefined}
            rel={PORTFOLIO.latestProjectUrl && PORTFOLIO.latestProjectUrl !== '#' ? 'noopener noreferrer' : undefined}
            onClick={(e) => {
              if (!PORTFOLIO.latestProjectUrl || PORTFOLIO.latestProjectUrl === '#') e.preventDefault();
            }}
          >
            <span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">
              <i className="pill--latest__dot" aria-hidden="true"></i>
              View Latest Project
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </span>
          </a>
          <h1 className="h1">
            <span className="sr-only">Hi, I'm Midhunraj RS. I am an AI Full Stack Developer, Computer Vision Specialist and Web Solutions Architect.</span>
            <span aria-hidden="true">
              <span className="line"><span style={{ '--d': '250ms' }}>Hi, I'm Midhunraj RS.</span></span>
              <span className="line"><span className="soft" style={{ '--d': '370ms' }}>I am an</span></span>
              <span className="cal-line">
                <span className="cal rv" id="cal" ref={calRef} style={{ '--d': '520ms' }}>
                  <span className="cal__body">
                    <span className="cal__stand"></span>
                    <span className="cal__stack">
                      <span className="cal__back"><span className="cal__holes"></span></span>
                      <span className="cal__page" data-under>
                        <span className="cal__holes"></span>
                        <span className="cal__word">Fullstack Engineer</span>
                        <span className="cal__no">01 / 05</span>
                        <span className="cal__shade"></span>
                      </span>
                      <span className="cal__leaf">
                        <span className="cal__face">
                          <span className="cal__holes"></span>
                          <span className="cal__word">Fullstack Engineer</span>
                          <span className="cal__no">01 / 05</span>
                          <span className="cal__shade"></span>
                        </span>
                        <span className="cal__rear"><span className="cal__holes"></span></span>
                      </span>
                    </span>
                    <span className="cal__rings"></span>
                  </span>
                  <span className="cal__measure"></span>
                </span>
              </span>
            </span>
          </h1>

          <div className="ctas rv" style={{ '--d': '750ms' }}>
            <button
              className="pill pill--dark pill--arrow"
              onClick={() => onGoTo('contact-form')}
            >
              <span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">
                Hire me
                <span className="pill__badge">
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7M7 7h10v10" />
                  </svg>
                </span>
              </span>
            </button>
            <button className="pill pill--outline" onClick={() => onGoTo('works')}>
              <span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">See my work</span>
            </button>
            <a
              className="pill pill--outline pill--resume"
              href={PORTFOLIO.resumeUrl || '#'}
              target={PORTFOLIO.resumeUrl && PORTFOLIO.resumeUrl !== '#' ? '_blank' : undefined}
              rel={PORTFOLIO.resumeUrl && PORTFOLIO.resumeUrl !== '#' ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (!PORTFOLIO.resumeUrl || PORTFOLIO.resumeUrl === '#') e.preventDefault();
              }}
            >
              <span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                Resume
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="shell hero__bar rv">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 8px #22c55e' }}></span>
          Available for work
        </span>
        <span className="mid">Thiruvananthapuram, Kerala, India</span>
        <span className="scroll" onClick={() => onGoTo('works')} style={{ cursor: 'pointer' }}>
          Scroll <span aria-hidden="true">↓</span>
        </span>
      </div>
    </section>
  );
}
