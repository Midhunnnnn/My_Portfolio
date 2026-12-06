import React, { useEffect, useLayoutEffect, useRef } from 'react';

export default function PullCord({ mode, onToggleMode, isHidden = false }) {
  const wrapRef = useRef(null);
  const cvRef = useRef(null);
  const hitRef = useRef(null);
  const strandRef = useRef(null);
  const onToggleRef = useRef(onToggleMode);
  const wakeRef = useRef(null);
  const drawRef = useRef(null);

  useEffect(() => {
    onToggleRef.current = onToggleMode;
  }, [onToggleMode]);

  useLayoutEffect(() => {
    if (drawRef.current) drawRef.current();
    if (wakeRef.current) wakeRef.current();
  }, [mode]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = cvRef.current;
    const hit = hitRef.current;
    const strand = strandRef.current;
    if (!wrap || !cv || !hit) return;

    const ctx = cv.getContext('2d');
    const N = 26;                         // segments
    const G = 4600;                       // gravity, px/s²
    const STEP = 1 / 120;                 // fixed physics step
    const ITER = 16;                      // constraint passes
    let dpr = 1, W = 300, H = 500;
    let seg = 10, ax = 150;
    const HIDDEN = 80;
    const L = 220;                        // visible rope rest length
    const pts = [];
    let grab = -1;
    let grabOff = { x: 0, y: 0 };
    let ptr = null, ptrPrev = null;
    let hoverPrev = null;
    let target = null;
    let ext = 0, extV = 0;
    let EXT_MAX = 52;
    let armed = true;
    let t = 0;
    let dropped = true;
    let live = true;
    let downAt = 0, downPos = { x: 0, y: 0 }, moved = 0;
    let handledPointerTapAt = 0;
    let raf = 0, lastTime = 0, acc = 0;
    let sleeping = false;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cordS = 1, knobS = 1;

    // Web Audio synthetic click sound
    let audioCtx = null;
    const playClickSound = () => {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      } catch (e) {}
    };

    function layout() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const vw = window.innerWidth;
      let offset = vw < 640 ? 1.15 * rem : 2.4 * rem;
      const ck = document.querySelector('.hdr .clock');
      if (ck && vw >= 1200) {
        offset = Math.max(1.2 * rem, vw - ck.getBoundingClientRect().right - 1.4 * rem);
      }
      const newAx = W - offset;
      const total = L + HIDDEN;
      seg = total / N;
      EXT_MAX = Math.max(38, Math.min(64, total * 0.2));

      if (!pts.length) {
        for (let i = 0; i <= N; i++) {
          const x = newAx, y = -HIDDEN + i * seg;
          pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i === N ? 0.28 : 1 });
        }
      } else {
        const dx = newAx - ax;
        for (const p of pts) { p.x += dx; p.px += dx; }
      }
      ax = newAx;
    }

    function wake() {
      if (sleeping) {
        sleeping = false;
        lastTime = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    wakeRef.current = wake;

    function triggerSwitch() {
      armed = false;
      playClickSound();
      if (onToggleRef.current) onToggleRef.current();
      try { navigator.vibrate?.(12); } catch (e) {}
    }

    function step(dt) {
      if (!dropped) return;
      t += dt;

      if (grab < 0) {
        const K = 760, C = 21;
        extV += (-K * ext - C * extV) * dt;
        ext += extV * dt;
      } else if (target) {
        const grabRestY = -HIDDEN + grab * seg;
        const pullDown = Math.max(0, target.y - grabRestY);
        const targetExt = Math.min(EXT_MAX, pullDown * 0.85);
        ext += (targetExt - ext) * 0.35;
      }

      if (ext > EXT_MAX * 0.78 && armed && live) {
        triggerSwitch();
      }
      if (ext < EXT_MAX * 0.22) armed = true;

      const a = pts[0];
      a.x = a.px = ax;
      a.y = a.py = -HIDDEN + ext;

      const wind = reduced ? 0 : (Math.sin(t * 0.63) * 18 + Math.sin(t * 1.71 + 1.3) * 8);
      const damp = grab >= 0 ? 0.992 : 0.989;
      for (let i = 1; i <= N; i++) {
        if (i === grab) continue;
        const p = pts[i];
        const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
        p.px = p.x; p.py = p.y;
        p.x += vx + wind * dt * dt * (i / N);
        p.y += vy + G * dt * dt;
      }
      if (grab >= 0 && target) {
        const g = pts[grab];
        g.px = g.x; g.py = g.y;
        g.x = target.x; g.y = target.y;
      }
      for (let k = 0; k < ITER; k++) {
        for (let i = 0; i < N; i++) {
          const p1 = pts[i], p2 = pts[i + 1];
          const w1 = (i === grab) ? 0 : p1.w, w2 = (i + 1 === grab) ? 0 : p2.w;
          const sw = w1 + w2; if (!sw) continue;
          const dx = p2.x - p1.x, dy = p2.y - p1.y;
          const d = Math.hypot(dx, dy) || 1e-6;
          const diff = (d - seg) / d / sw;
          p1.x += dx * diff * w1; p1.y += dy * diff * w1;
          p2.x -= dx * diff * w2; p2.y -= dy * diff * w2;
        }
      }
      for (let i = 1; i <= N; i++) {
        const p = pts[i];
        if (p.x < 18) {
          p.x = 18;
          p.px = p.x + (p.x - p.px) * 0.25;
        } else if (p.x > W - 18) {
          p.x = W - 18;
          p.px = p.x + (p.x - p.px) * 0.25;
        }
      }
    }

    function pathThrough(c, ps) {
      c.beginPath();
      c.moveTo(ps[0].x, ps[0].y);
      for (let i = 1; i < ps.length - 1; i++) {
        const mx = (ps[i].x + ps[i + 1].x) / 2, my = (ps[i].y + ps[i + 1].y) / 2;
        c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my);
      }
      const l = ps[ps.length - 1]; c.lineTo(l.x, l.y);
    }

    function knobPath(c) {
      c.beginPath();
      c.moveTo(-3.1, 6.2);
      c.bezierCurveTo(-3.6, 10.5, -9.6, 13.5, -9.6, 22.5);
      c.bezierCurveTo(-9.6, 30.5, -5.4, 35, 0, 35);
      c.bezierCurveTo(5.4, 35, 9.6, 30.5, 9.6, 22.5);
      c.bezierCurveTo(9.6, 13.5, 3.6, 10.5, 3.1, 6.2);
      c.closePath();
    }

    function drawKnob(c, x, y, ang, shadowOnly) {
      c.save();
      c.translate(x, y); c.rotate(ang - Math.PI / 2); c.scale(knobS, knobS);
      if (shadowOnly) {
        knobPath(c); c.fill();
        c.fillRect(-3.8, -0.8, 7.6, 8);
        c.restore(); return;
      }

      // 1. Turned brass ferrule with top lip & knurled rings
      const fg = c.createLinearGradient(-4, 0, 4, 0);
      fg.addColorStop(0, '#443214');
      fg.addColorStop(0.22, '#c8a85e');
      fg.addColorStop(0.42, '#fff0b8');
      fg.addColorStop(0.66, '#a4813b');
      fg.addColorStop(1, '#36260d');
      c.fillStyle = fg;
      c.beginPath();
      c.roundRect ? c.roundRect(-3.8, -0.8, 7.6, 7.8, 1.4) : c.rect(-3.8, -0.8, 7.6, 7.8);
      c.fill();

      // Top & bottom ferrule ring grooves + subtle knurling
      c.fillStyle = 'rgba(255,244,196,0.45)';
      c.fillRect(-3.7, -0.3, 7.4, 0.7);
      c.fillStyle = 'rgba(28,16,4,0.45)';
      c.fillRect(-3.8, 2.0, 7.6, 0.7);
      c.fillRect(-3.8, 4.1, 7.6, 0.7);
      c.fillStyle = 'rgba(255,240,180,0.3)';
      c.fillRect(-3.8, 2.7, 7.6, 0.45);
      c.fillRect(-3.8, 4.8, 7.6, 0.45);
      for (let kx = -3.0; kx <= 2.8; kx += 1.15) {
        c.fillStyle = 'rgba(0,0,0,0.18)';
        c.fillRect(kx, 0.5, 0.45, 1.3);
      }

      // 2. Turned walnut body with realistic woodgrain & carved lathe rings
      c.save();
      knobPath(c);
      c.clip();

      const bg = c.createLinearGradient(-9.6, 0, 9.6, 0);
      bg.addColorStop(0, '#1a0e07');
      bg.addColorStop(0.18, '#4a2b18');
      bg.addColorStop(0.38, '#855333');
      bg.addColorStop(0.54, '#6a3f24');
      bg.addColorStop(0.8, '#3b2112');
      bg.addColorStop(1, '#140a05');
      c.fillStyle = bg;
      c.fillRect(-10.5, 5, 21, 31);

      // Subtle vertical hardwood grain fibers
      const grains = [
        { x: -6.2, w: 0.7, a: 0.16, dark: true },
        { x: -4.1, w: 0.9, a: 0.14, dark: false },
        { x: -2.0, w: 0.6, a: 0.18, dark: true },
        { x: 0.4, w: 1.1, a: 0.12, dark: false },
        { x: 2.6, w: 0.7, a: 0.17, dark: true },
        { x: 5.2, w: 0.8, a: 0.15, dark: true },
      ];
      for (const g of grains) {
        c.strokeStyle = g.dark ? `rgba(18,8,3,${g.a})` : `rgba(214,158,108,${g.a})`;
        c.lineWidth = g.w;
        c.beginPath();
        c.moveTo(g.x * 0.55, 6);
        c.bezierCurveTo(g.x * 1.15, 15, g.x * 1.05, 25, g.x * 0.45, 35);
        c.stroke();
      }

      // Carved decorative lathe grooves (neck ring & lower belly ring)
      const drawGroove = (gy, halfW) => {
        c.strokeStyle = 'rgba(16,8,3,0.58)';
        c.lineWidth = 1.05;
        c.beginPath();
        c.moveTo(-halfW, gy);
        c.quadraticCurveTo(0, gy + 1.3, halfW, gy);
        c.stroke();

        c.strokeStyle = 'rgba(226,174,122,0.34)';
        c.lineWidth = 0.65;
        c.beginPath();
        c.moveTo(-halfW, gy + 1.0);
        c.quadraticCurveTo(0, gy + 2.3, halfW, gy + 1.0);
        c.stroke();
      };
      drawGroove(11.2, 5.4);
      drawGroove(27.2, 8.6);

      // Glossy satin-varnish specular highlight on upper-left curve
      const spec = c.createRadialGradient(-3.6, 18.5, 0.4, -3.2, 20.0, 9.5);
      spec.addColorStop(0, 'rgba(255, 232, 198, 0.36)');
      spec.addColorStop(0.45, 'rgba(255, 214, 165, 0.12)');
      spec.addColorStop(1, 'rgba(255, 214, 165, 0)');
      c.fillStyle = spec;
      c.fillRect(-10, 6, 20, 30);

      // Small turned brass finial tip at the bottom
      const tipGrad = c.createLinearGradient(-3, 32, 3, 32);
      tipGrad.addColorStop(0, '#5a421a');
      tipGrad.addColorStop(0.45, '#f2d98a');
      tipGrad.addColorStop(1, '#3e2c0f');
      c.fillStyle = tipGrad;
      c.fillRect(-3.6, 32.8, 7.2, 2.5);

      c.restore();

      // Crisp outer rim shading on walnut body
      knobPath(c);
      c.strokeStyle = 'rgba(18, 9, 4, 0.42)';
      c.lineWidth = 0.6;
      c.stroke();

      c.restore();
    }

    function drawBraidedRope(c, ps, isDark) {
      // Base cord cylinder
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = isDark ? '#cfc7be' : '#2c2725';
      c.lineWidth = 2.9 * cordS;
      pathThrough(c, ps);
      c.stroke();

      // Subtle lit edge on left side for cylindrical roundness
      c.translate(-0.55, 0);
      c.strokeStyle = isDark ? 'rgba(255, 250, 244, 0.45)' : 'rgba(120, 108, 102, 0.45)';
      c.lineWidth = 0.85 * cordS;
      pathThrough(c, ps);
      c.stroke();
      c.restore();

      // Diagonal twisted/braided fiber pattern along every segment
      c.save();
      c.lineCap = 'round';
      const strandLight = isDark ? 'rgba(255, 252, 246, 0.55)' : 'rgba(155, 142, 134, 0.52)';
      const strandDark = isDark ? 'rgba(42, 36, 32, 0.48)' : 'rgba(10, 8, 8, 0.65)';
      const halfW = 1.45 * cordS;

      let accum = 0;
      const pitch = 5.2; // twist spacing in px
      for (let i = 0; i < ps.length - 1; i++) {
        const a = ps[i];
        const b = ps[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len < 0.01) continue;
        const tx = dx / len;
        const ty = dy / len;
        const nx = -ty;
        const ny = tx;

        let d = (pitch - (accum % pitch)) % pitch;
        while (d <= len) {
          const px = a.x + tx * d;
          const py = a.y + ty * d;

          // Dark recessed twist crease
          c.strokeStyle = strandDark;
          c.lineWidth = 0.9 * cordS;
          c.beginPath();
          c.moveTo(px - nx * halfW - tx * 1.1, py - ny * halfW - ty * 1.1);
          c.lineTo(px + nx * halfW + tx * 1.1, py + ny * halfW + ty * 1.1);
          c.stroke();

          // Bright raised strand highlight right next to crease
          c.strokeStyle = strandLight;
          c.lineWidth = 0.85 * cordS;
          c.beginPath();
          c.moveTo(px - nx * halfW + tx * 0.4, py - ny * halfW + ty * 0.4);
          c.lineTo(px + nx * halfW + tx * 2.5, py + ny * halfW + ty * 2.5);
          c.stroke();

          d += pitch;
        }
        accum += len;
      }
      c.restore();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!pts.length) return;

      const pN = pts[N], pNm1 = pts[N - 1];
      const ang = Math.atan2(pN.y - pNm1.y, pN.x - pNm1.x);
      const isDark = document.documentElement.dataset.mode === 'dark';

      // shadow
      ctx.save();
      ctx.translate(6, 10);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3.1 * cordS;
      ctx.lineCap = 'round';
      pathThrough(ctx, pts);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      drawKnob(ctx, pN.x, pN.y, ang, true);
      ctx.restore();

      // braided/twisted cord pattern
      drawBraidedRope(ctx, pts, isDark);

      // brass & turned walnut bell knob
      drawKnob(ctx, pN.x, pN.y, ang, false);

      // center the 64x64 hitbox directly over the wooden knob
      const knobCenterX = pN.x + Math.cos(ang) * 18;
      const knobCenterY = pN.y + Math.sin(ang) * 18;
      hit.style.transform = `translate(${knobCenterX}px, ${knobCenterY}px)`;

      if (strand) {
        const topIdx = Math.min(N - 2, Math.max(2, Math.round((72 + HIDDEN) / seg)));
        const pTop = pts[topIdx];
        const topY = Math.max(64, pTop.y);
        const dxS = pN.x - pTop.x;
        const dyS = Math.max(60, pN.y - topY);
        const strandLen = Math.hypot(dxS, dyS);
        const strandTilt = -Math.atan2(dxS, dyS);
        strand.style.height = `${strandLen}px`;
        strand.style.transform = `translate(${pTop.x}px, ${topY}px) rotate(${strandTilt}rad)`;
      }
    }
    drawRef.current = draw;

    function loop(now) {
      if (lastTime) {
        acc += Math.min(0.1, (now - lastTime) / 1000);
        while (acc >= STEP) { step(STEP); acc -= STEP; }
      }
      lastTime = now;
      draw();

      let active = grab >= 0 || Math.abs(ext) > 0.35 || Math.abs(extV) > 0.8;
      if (!active) {
        for (let i = 1; i <= N; i++) {
          if (Math.hypot(pts[i].x - pts[i].px, pts[i].y - pts[i].py) > 0.05) { active = true; break; }
        }
      }
      if (active) {
        raf = requestAnimationFrame(loop);
      } else {
        sleeping = true;
      }
    }

    const local = e => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    function startDrag(e, idx) {
      wake();
      grab = idx;
      const p = local(e), g = pts[idx];
      grabOff = { x: p.x - g.x, y: p.y - g.y };
      ptr = ptrPrev = p;
      target = { x: g.x, y: g.y };
      downAt = performance.now();
      downPos = p;
      moved = 0;
      wrap.classList.add('dragging');
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
    }

    function onMove(e) {
      if (grab < 0) return;
      e.preventDefault();
      ptrPrev = ptr;
      ptr = local(e);
      moved = Math.max(moved, Math.hypot(ptr.x - downPos.x, ptr.y - downPos.y));
      target = { x: ptr.x - grabOff.x, y: ptr.y - grabOff.y };
      wake();
    }

    function endDrag() {
      if (grab < 0) return;
      const g = pts[grab];
      if (ptr && ptrPrev) {
        const vx = (ptr.x - ptrPrev.x), vy = (ptr.y - ptrPrev.y);
        g.px = g.x - vx * 0.55; g.py = g.y - vy * 0.55;
      }
      const tap = moved < 12 && performance.now() - downAt < 450;
      grab = -1; target = null; ptr = ptrPrev = null;
      wrap.classList.remove('dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      if (tap) {
        handledPointerTapAt = performance.now();
        tug();
      }
    }

    function tug() {
      wake();
      extV = EXT_MAX * 48;
      pts[N].px = pts[N].x + 2.2;
      const mid = pts[Math.floor(N * 0.6)];
      mid.px = mid.x - 1.4;
    }

    // Flexible hover / mouse brush physics along the entire hanging rope
    const onHoverMove = (e) => {
      if (grab >= 0 || reduced || e.pointerType === 'touch') return;
      const p = local(e);
      const prev = hoverPrev || p;
      hoverPrev = p;

      // Skip if pointer is far outside the hanging rope region
      if (p.x < -30 || p.x > W + 30 || p.y < 0 || p.y > L + 90) return;

      const dvx = Math.max(-22, Math.min(22, p.x - prev.x));
      const dvy = Math.max(-14, Math.min(14, p.y - prev.y));
      const speed = Math.hypot(dvx, dvy);
      if (speed < 0.25) return;

      let touched = false;
      for (let i = 2; i <= N; i++) {
        const node = pts[i];
        const dx = node.x - p.x;
        const dy = node.y - p.y;
        const dist = Math.hypot(dx, dy);

        // Brush radius around the rope and knob
        if (dist < 44) {
          const falloff = 1 - dist / 44;
          // Push gently in mouse movement direction + slight away deflection for crisp whip/sway
          const pushX = (dvx * 0.26 + (dx === 0 ? 0 : Math.sign(dx) * 0.45)) * falloff;
          const pushY = dvy * 0.14 * falloff;
          node.px -= pushX;
          node.py -= pushY;
          touched = true;
        }
      }

      if (touched) wake();
    };

    const onPointerDown = e => {
      e.preventDefault();
      startDrag(e, N);
    };

    const onStrandDown = e => {
      e.preventDefault();
      // Find closest node on rope to grab or tug
      const p = local(e);
      let bestIdx = N;
      let bestDist = Infinity;
      for (let i = 4; i <= N; i++) {
        const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      startDrag(e, bestIdx);
    };

    const onKeyDown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tug();
      }
    };

    const onClick = e => {
      e.preventDefault();
      if (performance.now() - handledPointerTapAt > 350) {
        tug();
      }
    };

    hit.addEventListener('pointerdown', onPointerDown);
    hit.addEventListener('keydown', onKeyDown);
    hit.addEventListener('click', onClick);

    if (strand) {
      strand.addEventListener('pointerdown', onStrandDown);
      strand.addEventListener('keydown', onKeyDown);
      strand.addEventListener('click', onClick);
    }

    window.addEventListener('pointermove', onHoverMove, { passive: true });

    layout();
    // Give the rope a gentle natural sway on initial drop-in
    if (!reduced && pts[N]) {
      pts[N].px = pts[N].x - 2.5;
      pts[Math.floor(N * 0.6)].px = pts[Math.floor(N * 0.6)].x - 1.2;
    }
    lastTime = performance.now();
    raf = requestAnimationFrame(loop);

    const onResize = () => { layout(); wake(); };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onHoverMove);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      hit.removeEventListener('pointerdown', onPointerDown);
      hit.removeEventListener('keydown', onKeyDown);
      hit.removeEventListener('click', onClick);
      if (strand) {
        strand.removeEventListener('pointerdown', onStrandDown);
        strand.removeEventListener('keydown', onKeyDown);
        strand.removeEventListener('click', onClick);
      }
    };
  }, []);

  return (
    <div className={`cord ${isHidden ? 'away' : ''}`} id="cord" ref={wrapRef}>
      <canvas className="cord__cv" ref={cvRef} aria-hidden="true" />
      <button
        className="cord__strand"
        ref={strandRef}
        aria-label="Toggle light and dark theme"
        tabIndex={-1}
      />
      <button
        className="cord__hit"
        id="cordHit"
        ref={hitRef}
        role="switch"
        aria-checked={mode === 'dark' ? 'true' : 'false'}
        aria-label="Dark mode (pull or click the cord)"
      />
    </div>
  );
}
