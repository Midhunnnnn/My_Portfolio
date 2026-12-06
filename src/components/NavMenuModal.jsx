import React, { useEffect } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

export default function NavMenuModal({ isOpen, onClose, onGoTo, onSelectDoor, onOpenContact }) {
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

  const handleNavClick = (action) => {
    onClose();
    action();
  };

  return (
    <div className="navm open" id="navm" role="dialog" aria-modal="true" aria-label="Navigation Menu">
      <div className="shell navm__top">
        <span className="brand" style={{ fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.25rem' }}>
          MIDHUNRAJ RS
        </span>
        <button className="close-btn" id="navClose" onClick={onClose} aria-label="Close menu">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="24" height="24">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="shell navm__nav" aria-label="Menu">
        <ul id="navList">
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onGoTo('home'))}>
              <small>01</small>
              <span>Home</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onSelectDoor(0))}>
              <small>02</small>
              <span>Web Development</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onSelectDoor(1))}>
              <small>03</small>
              <span>Fullstack Development</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onSelectDoor(2))}>
              <small>04</small>
              <span>Design &amp; Drawing</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onSelectDoor(3))}>
              <small>05</small>
              <span>Others</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(() => onGoTo('about'))}>
              <small>06</small>
              <span>My story</span>
            </button>
          </li>
          <li>
            <button className="navm__item" onClick={() => handleNavClick(onOpenContact)}>
              <small>07</small>
              <span>Contact</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="shell navm__bot">
        <div className="navm__info">
          <p><b>{PORTFOLIO.role}</b></p>
          <p>{PORTFOLIO.location}</p>
          <p><a href={`mailto:${PORTFOLIO.email}`}>{PORTFOLIO.email}</a></p>
          <p><a href={`tel:${PORTFOLIO.phone}`}>{PORTFOLIO.phoneFormatted}</a></p>
        </div>

        <button 
          className="sf__btn" 
          id="navStart" 
          onClick={() => handleNavClick(onOpenContact)}
          style={{ padding: '0.8rem 1.8rem' }}
        >
          Tell me what you need built →
        </button>
      </div>
    </div>
  );
}
