import React, { useEffect, useState } from 'react';

const LOADER_ITEMS = [
  { label: 'Fullstack Engineer', at: 8, bg: '#22304a', fg: '#E8E4E0', dir: 1 },
  { label: 'Design and Drawing Artist', at: 26, bg: '#4a3540', fg: '#E8E4E0', dir: -1 },
  { label: 'Node.js Express Specialist', at: 46, bg: '#7a8670', fg: '#F3EEEC', dir: 1 },
  { label: 'React + AI tools', at: 66, bg: '#a4552c', fg: '#F3EEEC', dir: -1 },
  { label: 'MongoDB MySQL', at: 84, bg: '#C4B0B0', fg: '#1A1818', dir: 1 },
];

export default function PageLoader({ onComplete }) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    let current = 0;
    let outTimer = 0;
    let readyTimer = 0;
    let removeTimer = 0;

    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 6) + 3;
      if (current >= 100) {
        current = 100;
        setCount(100);
        clearInterval(interval);
        outTimer = setTimeout(() => {
          setDone(true);
          readyTimer = setTimeout(() => {
            document.body.classList.add('ready');
          }, 180);
          removeTimer = setTimeout(() => {
            setRemoved(true);
            if (onComplete) onComplete();
          }, 1050);
        }, 320);
      } else {
        setCount(current);
      }
    }, 45);

    return () => {
      clearInterval(interval);
      clearTimeout(outTimer);
      clearTimeout(readyTimer);
      clearTimeout(removeTimer);
    };
  }, [onComplete]);

  if (removed) return null;

  return (
    <div
      className={`loader ${done ? 'out is-done' : ''}`}
      id="loader"
      aria-hidden={done ? 'true' : 'false'}
      style={{
        '--p': (count / 100).toFixed(3),
        pointerEvents: done ? 'none' : 'auto',
      }}
    >
      <div className="ld__bg"></div>
      <div className="ld__stack">
        {LOADER_ITEMS.map((item, idx) => (
          <div
            key={item.label}
            className={`ld__pill ${count >= item.at ? 'on' : ''}`}
            style={{
              '--k': idx,
              '--c': item.bg,
              '--t': item.fg,
              '--dir': item.dir,
            }}
          >
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      <div className="ld__hud">
        <div className="ld__top">
          <span><b>Midhunraj RS</b> — Portfolio</span>
          <span>Fullstack • Design • Node.js • React • DB</span>
        </div>
        <div className="ld__bot">
          <p className="ld__num">
            <small>Opening up the work</small>
            <span id="ldCount">{String(count).padStart(3, '0')}</span>
          </p>
          <div className="ld__bar">
            <i style={{ transform: `scaleX(${count / 100})`, transition: 'transform 0.06s linear' }}></i>
          </div>
        </div>
      </div>
    </div>
  );
}
