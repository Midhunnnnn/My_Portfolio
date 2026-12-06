import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolioData';

const WEB3FORMS_KEY = '0f1852b8-d9d5-4581-b164-e857fa465919';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactFooter({ onOpenContact, onGoTo, onSelectDoor }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const submittingRef = useRef(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / total)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToContactForm = () => {
    const el = document.getElementById('contact-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 350);
    }
  };

  const handleFieldChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (status.type === 'error') {
      setStatus({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !subject || !message) {
      setStatus({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name,
          email,
          subject,
          message,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) {
        setStatus({
          type: 'success',
          text: 'Thank you! Your message has been sent successfully.',
        });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus({
          type: 'error',
          text: result.message || 'Unable to send your message right now. Please try again.',
        });
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: 'Network error while sending your message. Please check your connection and try again.',
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <footer className="sf" id="contact-footer">
        <div className="sf__in">
          <p className="sf__eye">
            <i></i>Available for new work
          </p>
          <h2 className="sf__h" id="sfTitle">
            Need something built?
            <span>Let's make it happen.</span>
          </h2>
          <p className="sf__p">
            I'm available for web applications, AI integrations, computer vision pipelines, and full-stack solutions. Based in Thiruvananthapuram, Kerala, working with clients worldwide. Replies within 5 hours.
          </p>

          <div className="sf__cta">
            <button className="sf__ghost" type="button" onClick={() => onGoTo('works')}>
              See my work
            </button>
          </div>

          {/* Web3Forms Contact Form */}
          <form className="sf__form" id="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="sf__fgrid">
              <div className="sf__field">
                <label htmlFor="cf-name">Full Name *</label>
                <input
                  ref={nameInputRef}
                  id="cf-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleFieldChange('name')}
                  disabled={isSubmitting}
                />
              </div>

              <div className="sf__field">
                <label htmlFor="cf-email">Email Address *</label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleFieldChange('email')}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="sf__field">
              <label htmlFor="cf-subject">Subject *</label>
              <input
                id="cf-subject"
                name="subject"
                type="text"
                required
                placeholder="Job Opportunity – Full Stack Developer"
                value={formData.subject}
                onChange={handleFieldChange('subject')}
                disabled={isSubmitting}
              />
            </div>

            <div className="sf__field">
              <label htmlFor="cf-message">Message *</label>
              <textarea
                id="cf-message"
                name="message"
                rows="4"
                required
                placeholder="Tell me about the role, project scope, or timeline..."
                value={formData.message}
                onChange={handleFieldChange('message')}
                disabled={isSubmitting}
              />
            </div>

            {status.text && (
              <p
                id="cf-status"
                role="status"
                aria-live="polite"
                className={`sf__status ${status.type === 'success' ? 'sf__status--ok' : 'sf__status--err'}`}
              >
                {status.text}
              </p>
            )}

            <div className="sf__fbot">
              <button
                type="submit"
                className="sf__btn"
                id="cf-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}{' '}
                <b>
                  {isSubmitting ? (
                    <span className="sf__spin" aria-hidden="true" />
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  )}
                </b>
              </button>
            </div>
          </form>

          {/* Giant Fitted Name Banner */}
          <div 
            style={{ 
              margin: '3rem 0 2rem 0', 
              textAlign: 'center', 
              fontSize: 'clamp(2.5rem, 8vw, 6.5rem)', 
              fontWeight: 900, 
              letterSpacing: '-0.04em',
              textTransform: 'uppercase',
              color: 'var(--foreground)',
              opacity: 0.12,
              lineHeight: 0.9,
              userSelect: 'none'
            }}
          >
            MIDHUNRAJ RS
          </div>

          <div className="sf__cols">
            <div>
              <h3>Work</h3>
              <ul className="work">
                <li>
                  <button onClick={() => onSelectDoor(0)} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>
                    Web Development
                  </button>
                </li>
                <li>
                  <button onClick={() => onSelectDoor(1)} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>
                    Fullstack Development
                  </button>
                </li>
                <li>
                  <button onClick={() => onSelectDoor(2)} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>
                    Design &amp; Drawing
                  </button>
                </li>
                <li>
                  <button onClick={() => onSelectDoor(3)} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>
                    Others
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3>Navigate</h3>
              <ul>
                <li><button onClick={() => onGoTo('home')} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>Home</button></li>
                <li><button onClick={() => onGoTo('works')} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>Doors &amp; Projects</button></li>
                <li><button onClick={() => onGoTo('about')} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>My story</button></li>
                <li><button onClick={onOpenContact} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer' }}>Contact</button></li>
              </ul>
            </div>

            <div>
              <h3>Contact</h3>
              <ul>
                <li>
                  <a href={`mailto:${PORTFOLIO.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {PORTFOLIO.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${PORTFOLIO.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {PORTFOLIO.phoneFormatted}
                  </a>
                </li>
                <li className="st">{PORTFOLIO.location}</li>
              </ul>
            </div>

            <div>
              <h3>Status</h3>
              <ul>
                <li className="st" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }}></span>
                  Available for work
                </li>
                <li className="st">Remote-first, worldwide</li>
                <li className="st">IST (UTC +5:30)</li>
              </ul>
            </div>
          </div>

          <div className="sf__bot">
            <span>© 2026 Midhunraj RS. Designed and built with React, GSAP &amp; CSS.</span>
            <span>All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* Floating Back-To-Top button */}
      <button 
        className={`totop ${scrollProgress > 0.08 ? 'on' : ''}`} 
        onClick={scrollToTop} 
        aria-label="Back to top"
        style={{
          position: 'fixed',
          right: '1.5rem',
          bottom: '1.5rem',
          zIndex: 85,
          opacity: scrollProgress > 0.08 ? 1 : 0,
          pointerEvents: scrollProgress > 0.08 ? 'auto' : 'none',
          transition: 'opacity 0.3s ease, transform 0.3s ease'
        }}
      >
        <svg className="ring" viewBox="0 0 52 52" aria-hidden="true" width="48" height="48">
          <circle 
            className="ring__track" 
            cx="26" cy="26" r="23" 
            fill="none" 
            stroke="currentColor" 
            strokeOpacity="0.15" 
            strokeWidth="2.5" 
          />
          <circle 
            className="ring__prog" 
            cx="26" cy="26" r="23" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeDasharray="144.51"
            strokeDashoffset={`${144.51 * (1 - scrollProgress)}`}
            transform="rotate(-90 26 26)"
          />
        </svg>
        <span className="arrow" aria-hidden="true">↑</span>
      </button>
    </>
  );
}
