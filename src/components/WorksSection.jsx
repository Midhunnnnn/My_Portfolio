import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import gsap from 'gsap';
import { PORTFOLIO } from '../data/portfolioData';

const WorksSection = forwardRef(function WorksSection({ onSelectDoor, onTransitionChange }, ref) {
  const [activeDoorIndex, setActiveDoorIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [enteringIndex, setEnteringIndex] = useState(-1);
  const [pressedIndex, setPressedIndex] = useState(-1);
  const [isThrough, setIsThrough] = useState(false);
  const [doorsAngles, setDoorsAngles] = useState([0, 0, 0, 0]);

  const secRef = useRef(null);
  const pinRef = useRef(null);
  const wallRef = useRef(null);
  const rowRef = useRef(null);
  const unitRefs = useRef([]);
  const openingRefs = useRef([]);
  const doorLeafRefs = useRef([]);
  const roomRefs = useRef([]);
  const roomLightRefs = useRef([]);
  const spillRefs = useRef([]);
  const poolRefs = useRef([]);
  const dinfoRef = useRef(null);

  const doorsAnglesRef = useRef([0, 0, 0, 0]);
  const enteringRef = useRef(false);
  const tlRef = useRef(null);
  const routeRafRef = useRef(0);
  const routeTimerRef = useRef(0);

  const doors = PORTFOLIO.doors;

  // Direct DOM update for a single door's angle so GSAP animations never trigger 60fps React re-renders
  const applyDoorAngleDOM = useCallback((idx, angle) => {
    const openFraction = Math.min(1, Math.max(0, angle / 75));
    const unitEl = unitRefs.current[idx];
    const leafEl = doorLeafRefs.current[idx];
    const roomEl = roomRefs.current[idx];
    const lightEl = roomLightRefs.current[idx];
    const spillEl = spillRefs.current[idx];
    const poolEl = poolRefs.current[idx];

    if (unitEl) unitEl.style.setProperty('--o', openFraction.toFixed(4));
    if (leafEl) leafEl.style.transform = `rotateY(${angle}deg)`;
    if (roomEl) roomEl.style.opacity = String(Math.min(1, 0.32 + openFraction * 0.68));
    if (lightEl) lightEl.style.opacity = String(Math.min(1, openFraction * 1.1));
    if (spillEl) spillEl.style.opacity = String(openFraction);
    if (poolEl) poolEl.style.opacity = String(openFraction * 0.8);
  }, []);

  const positionDinfo = useCallback((idx) => {
    const dinfoEl = dinfoRef.current;
    const wallEl = wallRef.current;
    const rowEl = rowRef.current;
    if (!dinfoEl || !wallEl || !rowEl) return;

    // On mobile (<= 639.98px), CSS handles stacked relative layout
    if (window.innerWidth < 640) {
      dinfoEl.style.left = '';
      dinfoEl.style.top = '';
      dinfoEl.style.maxWidth = '';
      return;
    }

    const targetIdx = idx >= 0 ? idx : 0;
    const unitEl = unitRefs.current[targetIdx];
    if (!unitEl) return;

    const wallRect = wallEl.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();
    const unitRect = unitEl.getBoundingClientRect();
    const rootFs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

    const rowLeft = rowRect.left - wallRect.left;
    const rowRight = rowRect.right - wallRect.left;
    const doorLeft = unitRect.left - wallRect.left;
    const doorRight = unitRect.right - wallRect.left;
    const doorTop = unitRect.top - wallRect.top;
    const doorHeight = unitRect.height;

    // Doors 0 & 1 (left half) place info on the right; Doors 2 & 3 (right half) place info on the left
    const onRight = targetIdx < 2;
    const minDoorGap = rootFs * 1.5;
    const spaceStart = onRight ? doorRight + minDoorGap : rowLeft;
    const spaceEnd = onRight ? rowRight : doorLeft - minDoorGap;
    const availWidth = Math.max(180, spaceEnd - spaceStart);

    const preferredMax = rootFs * 28;
    const maxWidth = Math.min(preferredMax, availWidth);
    dinfoEl.style.maxWidth = `${maxWidth}px`;

    const dinfoWidth = dinfoEl.offsetWidth;
    const dinfoHeight = dinfoEl.offsetHeight;

    const left = spaceStart + Math.max(0, (availWidth - dinfoWidth) / 2);
    const idealTop = doorTop + (doorHeight - dinfoHeight) * 0.44;
    const minTop = doorTop + 4;
    const maxTop = Math.max(minTop, doorTop + doorHeight - dinfoHeight - 4);
    const top = Math.max(minTop, Math.min(idealTop, maxTop));

    dinfoEl.style.left = `${left}px`;
    dinfoEl.style.top = `${top}px`;
  }, []);

  useLayoutEffect(() => {
    if (enteringRef.current) return;
    const targetIdx = hoveredIndex >= 0 ? hoveredIndex : activeDoorIndex;
    positionDinfo(targetIdx);
  }, [hoveredIndex, activeDoorIndex, positionDinfo]);

  // Mobile sticky horizontal door carousel driven by vertical scroll
  useEffect(() => {
    const syncMobileCarousel = () => {
      const secEl = secRef.current;
      const rowEl = rowRef.current;
      if (!secEl || !rowEl) return;

      if (window.innerWidth >= 640) {
        rowEl.style.transform = '';
        return;
      }
      if (enteringRef.current) return;

      const secRect = secEl.getBoundingClientRect();
      const maxScroll = Math.max(1, secEl.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -secRect.top / maxScroll));
      const u0 = unitRefs.current[0];
      const u1 = unitRefs.current[1];
      if (u0 && u1) {
        const step = u1.offsetLeft - u0.offsetLeft;
        rowEl.style.transform = `translate3d(${-(progress * (doors.length - 1) * step)}px, 0, 0)`;
      }
      const nextIdx = Math.min(doors.length - 1, Math.max(0, Math.round(progress * (doors.length - 1))));
      setActiveDoorIndex(nextIdx);
    };

    window.addEventListener('scroll', syncMobileCarousel, { passive: true });
    window.addEventListener('resize', syncMobileCarousel, { passive: true });
    syncMobileCarousel();
    return () => {
      window.removeEventListener('scroll', syncMobileCarousel);
      window.removeEventListener('resize', syncMobileCarousel);
    };
  }, [doors.length]);

  const scrollToMobileDoor = (idx) => {
    const secEl = secRef.current;
    if (!secEl) return;
    if (window.innerWidth >= 640) {
      handleDoorClick(idx);
      return;
    }
    const maxScroll = Math.max(1, secEl.offsetHeight - window.innerHeight);
    const secTopDoc = secEl.getBoundingClientRect().top + window.scrollY;
    const targetY = secTopDoc + (idx / Math.max(1, doors.length - 1)) * maxScroll;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleResize = () => {
      if (enteringRef.current) return;
      const targetIdx = hoveredIndex >= 0 ? hoveredIndex : activeDoorIndex;
      positionDinfo(targetIdx);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined' && wallRef.current) {
      ro = new ResizeObserver(handleResize);
      ro.observe(wallRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [hoveredIndex, activeDoorIndex, positionDinfo]);

  // Spring physics interpolation for hover door opening angle
  useEffect(() => {
    if (enteringRef.current) return;

    let animId;
    const targetAngles = [0, 0, 0, 0];
    if (hoveredIndex >= 0) {
      targetAngles[hoveredIndex] = 22; // cracked open on hover
    }

    const currentAngles = [...doorsAnglesRef.current];
    const updateSpring = () => {
      if (enteringRef.current) return;
      let changed = false;
      for (let i = 0; i < 4; i++) {
        const diff = targetAngles[i] - currentAngles[i];
        if (Math.abs(diff) > 0.1) {
          currentAngles[i] += diff * 0.18;
          changed = true;
        } else {
          currentAngles[i] = targetAngles[i];
        }
      }
      if (changed) {
        const next = [...currentAngles];
        doorsAnglesRef.current = next;
        setDoorsAngles(next);
        animId = requestAnimationFrame(updateSpring);
      } else {
        const settled = [...targetAngles];
        doorsAnglesRef.current = settled;
        setDoorsAngles(settled);
      }
    };

    animId = requestAnimationFrame(updateSpring);
    return () => cancelAnimationFrame(animId);
  }, [hoveredIndex]);

  useEffect(() => {
    return () => {
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }
      if (routeRafRef.current) cancelAnimationFrame(routeRafRef.current);
      if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
      document.body.classList.remove('door-entering');
    };
  }, []);

  useImperativeHandle(ref, () => ({
    enterDoor(doorIdx) {
      if (enteringRef.current) return;
      const idx = doorIdx >= 0 && doorIdx < doors.length ? doorIdx : 0;
      const secEl = secRef.current;
      const opEl = openingRefs.current[idx];
      if (!secEl || !opEl) {
        onSelectDoor(idx, { viaDoor: false });
        return;
      }

      if (routeRafRef.current) cancelAnimationFrame(routeRafRef.current);
      if (routeTimerRef.current) clearTimeout(routeTimerRef.current);

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      const opRect = opEl.getBoundingClientRect();
      const inView =
        opRect.width > 0 &&
        opRect.top >= 20 &&
        opRect.bottom <= window.innerHeight + 60;

      if (inView || reduced) {
        if (!inView && reduced) {
          secEl.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        handleDoorClick(idx);
        return;
      }

      // Smoothly bring the doors wall into view, then walk straight through the chosen door
      onTransitionChange?.(true);
      secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

      let lastY = window.scrollY;
      let stableFrames = 0;
      const startedAt = performance.now();

      const launchDoor = () => {
        if (routeRafRef.current) cancelAnimationFrame(routeRafRef.current);
        if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
        routeRafRef.current = 0;
        routeTimerRef.current = 0;
        handleDoorClick(idx);
      };

      const checkScroll = () => {
        const nowY = window.scrollY;
        const secTop = secEl.getBoundingClientRect().top;
        if (Math.abs(secTop) <= 8) {
          launchDoor();
          return;
        }
        if (Math.abs(nowY - lastY) < 1.5 && performance.now() - startedAt > 120) {
          stableFrames += 1;
          if (stableFrames >= 3) {
            launchDoor();
            return;
          }
        } else {
          stableFrames = 0;
        }
        lastY = nowY;
        if (performance.now() - startedAt >= 650) {
          launchDoor();
          return;
        }
        routeRafRef.current = requestAnimationFrame(checkScroll);
      };

      routeRafRef.current = requestAnimationFrame(checkScroll);
      routeTimerRef.current = setTimeout(launchDoor, 700);
    },
    playExit(doorIdx) {
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }

      const zoomEl = window.innerWidth < 640 ? (pinRef.current || secRef.current) : secRef.current;
      const idx = doorIdx >= 0 && doorIdx < doors.length ? doorIdx : 0;
      const opEl = openingRefs.current[idx];
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      if (!zoomEl || !opEl || reduced) {
        if (zoomEl) gsap.set(zoomEl, { clearProps: 'transform,transformOrigin' });
        setIsThrough(false);
        doorsAnglesRef.current = [0, 0, 0, 0];
        setDoorsAngles([0, 0, 0, 0]);
        setEnteringIndex(-1);
        setHoveredIndex(-1);
        setPressedIndex(-1);
        enteringRef.current = false;
        document.body.classList.remove('door-entering');
        onTransitionChange?.(false);
        return;
      }

      enteringRef.current = true;
      onTransitionChange?.(true);
      document.body.classList.add('door-entering');
      setIsThrough(true);
      setEnteringIndex(idx);
      setHoveredIndex(idx);
      setActiveDoorIndex(idx);
      setPressedIndex(-1);

      // Clear any residual transform before measuring base rect
      gsap.set(zoomEl, { clearProps: 'transform,transformOrigin' });

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const zoomRect = zoomEl.getBoundingClientRect();
      const opRect = opEl.getBoundingClientRect();
      const opCx = opRect.left + opRect.width * 0.5;
      const opCy = opRect.top + opRect.height * 0.46;
      const localOx = opCx - zoomRect.left;
      const localOy = opCy - zoomRect.top;
      const startScale = Math.min(
        4.2,
        Math.max(vw / Math.max(opRect.width, 1), vh / Math.max(opRect.height, 1)) * 0.85
      );
      const dx = vw * 0.5 - opCx;
      const dy = vh * 0.52 - opCy;

      doorsAnglesRef.current = [0, 0, 0, 0];
      doorsAnglesRef.current[idx] = 84;
      applyDoorAngleDOM(idx, 84);

      gsap.set(zoomEl, {
        transformOrigin: `${localOx}px ${localOy}px`,
        x: dx,
        y: dy,
        scale: startScale,
        force3D: true,
      });

      const angleProxy = { val: 84 };
      const tl = gsap.timeline({
        delay: 0.21,
        onComplete: () => {
          gsap.set(zoomEl, { clearProps: 'transform,transformOrigin' });
          setIsThrough(false);
          doorsAnglesRef.current = [0, 0, 0, 0];
          applyDoorAngleDOM(idx, 0);
          setDoorsAngles([0, 0, 0, 0]);
          setEnteringIndex(-1);
          setHoveredIndex(-1);
          setPressedIndex(-1);
          enteringRef.current = false;
          document.body.classList.remove('door-entering');
          onTransitionChange?.(false);
          tlRef.current = null;
        },
      });
      tlRef.current = tl;

      tl.to(
        zoomEl,
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.68,
          ease: 'power3.inOut',
          force3D: true,
        },
        0
      );

      tl.to(
        angleProxy,
        {
          val: 0,
          duration: 0.58,
          ease: 'power2.inOut',
          onUpdate: () => {
            doorsAnglesRef.current[idx] = angleProxy.val;
            applyDoorAngleDOM(idx, angleProxy.val);
          },
        },
        0.12
      );

      tl.call(
        () => {
          onTransitionChange?.(false);
        },
        null,
        0.54
      );
    },
  }));

  const handleDoorHover = (idx) => {
    if (enteringRef.current) return;
    setHoveredIndex(idx);
    setActiveDoorIndex(idx);
    const ext = doors[idx]?.externalUrl;
    if (ext && !document.querySelector(`link[data-prefetch-door="${idx}"]`)) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = ext;
      link.as = 'document';
      link.dataset.prefetchDoor = String(idx);
      document.head.appendChild(link);
    }
  };

  const handleDoorLeave = () => {
    if (enteringRef.current) return;
    setHoveredIndex(-1);
  };

  const handleDoorClick = (idx) => {
    if (enteringRef.current) return;

    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const zoomEl = window.innerWidth < 640 ? (pinRef.current || secRef.current) : secRef.current;
    const opEl = openingRefs.current[idx];

    if (reduced || !zoomEl || !opEl) {
      const quickAngles = [0, 0, 0, 0];
      quickAngles[idx] = 75;
      doorsAnglesRef.current = quickAngles;
      setDoorsAngles(quickAngles);
      onSelectDoor(idx, { viaDoor: true });
      return;
    }

    enteringRef.current = true;
    onTransitionChange?.(true);
    document.body.classList.add('door-entering');
    setIsThrough(true);
    setEnteringIndex(idx);
    setHoveredIndex(idx);
    setActiveDoorIndex(idx);
    setPressedIndex(idx);

    gsap.set(zoomEl, { clearProps: 'transform,transformOrigin' });

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const zoomRect = zoomEl.getBoundingClientRect();
    const opRect = opEl.getBoundingClientRect();
    const opCx = opRect.left + opRect.width * 0.5;
    const opCy = opRect.top + opRect.height * 0.46;
    const localOx = opCx - zoomRect.left;
    const localOy = opCy - zoomRect.top;
    const targetScale = Math.min(
      14,
      Math.max(vw / Math.max(opRect.width, 1), vh / Math.max(opRect.height, 1)) * 1.28
    );
    const dx = vw * 0.5 - opCx;
    const dy = vh * 0.52 - opCy;

    gsap.set(zoomEl, {
      transformOrigin: `${localOx}px ${localOy}px`,
      x: 0,
      y: 0,
      scale: 1,
      force3D: true,
    });

    const startAngle = doorsAnglesRef.current[idx] || 0;
    const angleProxy = { val: startAngle };

    const tl = gsap.timeline();
    tlRef.current = tl;

    // Release lever grip after pressing down
    tl.call(
      () => {
        setPressedIndex(-1);
      },
      null,
      0.17
    );

    // Swing chosen door leaf wide open without React re-renders per frame
    tl.to(
      angleProxy,
      {
        val: 92,
        duration: 0.48,
        ease: 'power3.out',
        onUpdate: () => {
          doorsAnglesRef.current[idx] = angleProxy.val;
          applyDoorAngleDOM(idx, angleProxy.val);
        },
      },
      0.06
    );

    // Smooth camera glide right through the open arched doorway
    tl.to(
      zoomEl,
      {
        x: dx,
        y: dy,
        scale: targetScale,
        duration: 0.76,
        ease: 'power3.inOut',
        force3D: true,
      },
      0.12
    );

    const resetDoorState = () => {
      gsap.set(zoomEl, { clearProps: 'transform,transformOrigin' });
      setIsThrough(false);
      doorsAnglesRef.current = [0, 0, 0, 0];
      applyDoorAngleDOM(idx, 0);
      setDoorsAngles([0, 0, 0, 0]);
      setEnteringIndex(-1);
      setHoveredIndex(-1);
      setPressedIndex(-1);
      enteringRef.current = false;
      document.body.classList.remove('door-entering');
      tlRef.current = null;
    };

    // Trigger doorway portal reveal while doorway fills viewport center
    tl.call(
      () => {
        onSelectDoor(idx, { viaDoor: true });
      },
      null,
      0.54
    );

    // Quietly reset section transforms behind the fully lit room view
    tl.call(resetDoorState, null, 1.32);
  };

  const activeInfo = activeDoorIndex >= 0 ? doors[activeDoorIndex] : doors[0];
  const hasFocus = hoveredIndex >= 0 || enteringIndex >= 0;

  return (
    <section
      className={`doors ${hasFocus ? 'focus' : ''} ${isThrough ? 'through lift' : ''}`}
      id="works"
      ref={secRef}
    >
      <div className="doors__tex" aria-hidden="true"></div>

      <div className="doors__pin" ref={pinRef}>
        <div className="shell doors__wall" ref={wallRef}>
          <h2 className="sr-only" id="doorsTitle">My work, one door per skill</h2>
          <p className="paint" aria-hidden="true">
            Magic happens <br className="mbr" />behind the doors
          </p>
          <p className="doors__hint" aria-hidden="true">Click any door to explore projects</p>

          {/* Dynamic Info Panel */}
          <div
            className={`dinfo ${hoveredIndex >= 0 && enteringIndex < 0 ? 'on' : ''}`}
            id="dinfo"
            ref={dinfoRef}
            aria-live="polite"
          >
            <h3 className="dinfo__h">{activeInfo.headline}</h3>
            <p className="dinfo__t">{activeInfo.subheadline}</p>
            <ul className="dinfo__p" key={activeInfo.id}>
              {activeInfo.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          <p className="doors__dots" aria-hidden="true">
            {doors.map((_, i) => (
              <i
                key={i}
                className={i === (hoveredIndex >= 0 ? hoveredIndex : activeDoorIndex) ? 'on' : ''}
                style={{ cursor: 'pointer' }}
                onClick={() => scrollToMobileDoor(i)}
              />
            ))}
          </p>

          {/* Row of 4 3D Doors */}
          <ul className="doors__row" ref={rowRef}>
            {doors.map((d, i) => {
              const isActive = hoveredIndex === i || enteringIndex === i;
              const isPressed = pressedIndex === i;
              const angle = doorsAngles[i];
              const openFraction = Math.min(1, Math.max(0, angle / 75));

              return (
                <li
                  key={d.id}
                  ref={(el) => {
                    unitRefs.current[i] = el;
                  }}
                  className={`unit ${isActive ? 'on' : ''} ${isPressed ? 'press' : ''}`}
                  style={{
                    '--i': i,
                    '--door': d.color,
                    '--door-dk': d.colorDark,
                    '--o': openFraction.toFixed(4),
                  }}
                >
                  <button
                    className="doorway"
                    aria-label={`Open the ${d.plate} door`}
                    onMouseEnter={() => handleDoorHover(i)}
                    onMouseLeave={handleDoorLeave}
                    onFocus={() => handleDoorHover(i)}
                    onBlur={handleDoorLeave}
                    onClick={() => handleDoorClick(i)}
                  >
                    <span className="casing"></span>
                    <span
                      className="opening"
                      ref={(el) => {
                        openingRefs.current[i] = el;
                      }}
                    >
                      <span
                        className="room"
                        ref={(el) => {
                          roomRefs.current[i] = el;
                        }}
                        style={{ opacity: Math.min(1, 0.32 + openFraction * 0.68) }}
                      >
                        <span
                          className="room__light"
                          ref={(el) => {
                            roomLightRefs.current[i] = el;
                          }}
                          style={{ opacity: Math.min(1, openFraction * 1.1) }}
                        />
                      </span>
                      <span
                        className="spill"
                        ref={(el) => {
                          spillRefs.current[i] = el;
                        }}
                        style={{ opacity: openFraction }}
                      ></span>

                      {/* The Door Leaf itself */}
                      <span
                        className="door"
                        ref={(el) => {
                          doorLeafRefs.current[i] = el;
                        }}
                        style={{
                          transform: `rotateY(${angle}deg)`,
                          transformOrigin: 'left center',
                        }}
                      >
                        <span className="door__flute"></span>
                        <span className="plate">{d.plate}</span>
                        <span className="handle">
                          <span className="handle__lever"></span>
                          <span className="handle__lock"></span>
                        </span>
                        <span className="door__shade"></span>
                        <span className="leak"></span>
                      </span>

                      <span className="sill"></span>
                    </span>
                    <span
                      className="pool"
                      ref={(el) => {
                        poolRefs.current[i] = el;
                      }}
                      style={{ opacity: openFraction * 0.8 }}
                    ></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
});

export default WorksSection;
