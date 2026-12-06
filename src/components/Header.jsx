import React, { useState, useEffect } from 'react';

export default function Header({ onOpenMenu, onOpenContact, onSelectDoor, onGoTo, isHidden = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [timeStr, setTimeStr] = useState('9:41am');
  const [dateStr, setDateStr] = useState('12 March, 2026');
  const [dshortStr, setDshortStr] = useState('12 Mar');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Live clock formatted in India (IST)
    const updateTime = () => {
      const now = new Date();
      // Format time in Asia/Kolkata
      const timeFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      const parts = timeFormatter.formatToParts(now);
      let h = '', m = '', dayPeriod = '';
      for (const p of parts) {
        if (p.type === 'hour') h = p.value;
        if (p.type === 'minute') m = p.value;
        if (p.type === 'dayPeriod') dayPeriod = p.value.toLowerCase();
      }
      setTimeStr(`${h}:${m}${dayPeriod}`);

      const dateFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      setDateStr(dateFormatter.format(now));

      const shortFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short'
      });
      setDshortStr(shortFormatter.format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 10000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, []);

  return (
    <header className={`hdr rv ${scrolled ? 'stuck is-scrolled' : ''} ${isHidden ? 'away' : ''}`}>
      <div className="shell hdr__in">
        <nav aria-label="Primary">
          <ul className="nav">
            <li>
              <button onClick={() => onGoTo('home')} aria-current="page">
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Home</span>
              </button>
            </li>
            <li>
              <button onClick={() => onSelectDoor(0)}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Web Development</span>
              </button>
            </li>
            <li>
              <button onClick={() => onSelectDoor(1)}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Fullstack Development</span>
              </button>
            </li>
            <li>
              <button onClick={() => onSelectDoor(2)}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Design &amp; Drawing</span>
              </button>
            </li>
            <li>
              <button onClick={() => onSelectDoor(3)}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Others</span>
              </button>
            </li>
            <li>
              <button onClick={() => onGoTo('about')}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">My story</span>
              </button>
            </li>
            <li>
              <button onClick={onOpenContact}>
                <span data-h="y 0 -2|o .8 1" data-hs="320 22" data-ht="button">Contact</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="hdr__right">
          <div className="chip clock" aria-label="Local time in Thiruvananthapuram, India">
            <span className="clock__lbl">Local time</span>
            <span className="clock__time tnum" data-time>{timeStr}</span>
            <span className="clock__sep" aria-hidden="true">•</span>
            <span className="clock__date" data-date>{dateStr}</span>
            <span className="clock__ds" data-dshort>{dshortStr}</span>
          </div>

          <button 
            className="chip menu-btn" 
            id="menuBtn" 
            style={{ minHeight: '44px', minWidth: '44px' }} 
            aria-haspopup="dialog" 
            aria-controls="navm" 
            aria-label="Menu"
            onClick={onOpenMenu}
          >
            <span data-h="s 1 1.05" data-hs="320 18" data-ht=".menu-btn">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="word">Menu</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
