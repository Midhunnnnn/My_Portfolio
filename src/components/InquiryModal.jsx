import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

const WEB3FORMS_KEY = '0f1852b8-d9d5-4581-b164-e857fa465919';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InquiryModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [fit, setFit] = useState('Full Stack Web Application');
  const [budget, setBudget] = useState('₹3,000 – ₹8,000 (Standard full-stack project)');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    site: '',
    project: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submittingRef = useRef(false);

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setStep(1);
    setFormData({ name: '', email: '', phone: '', site: '', project: '' });
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetAndClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNext = () => {
    setError('');
    setStep(s => Math.min(3, s + 1));
  };

  const handleBack = () => {
    setError('');
    setStep(s => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const site = formData.site.trim();
    const project = formData.project.trim();

    if (!name || !email) {
      setError('Please provide your name and a valid email address.');
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Direct Inquiry: ${fit}`,
          name,
          email,
          discipline: fit,
          budget,
          phone: phone || 'Not provided',
          website: site || 'Not provided',
          message: project || `Inquiry for ${fit} (${budget})`,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) {
        setSubmitted(true);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (err) {}
      } else {
        setError(result.message || 'Unable to send inquiry right now. Please try again.');
      }
    } catch (err) {
      setError('Network error while sending your inquiry. Please check your connection and try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal open"
      id="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="modal__panel" id="mPanel" onClick={e => e.stopPropagation()}>
        <button className="x-btn" id="mClose" onClick={resetAndClose} aria-label="Close dialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="18" height="18">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {!submitted ? (
          <form className="m__form" id="mForm" onSubmit={handleSubmit}>
            <div className="mhead">
              <p>Direct Inquiry</p>
              <h2 id="mTitle">
                {step === 1 && "Tell me what you need built."}
                {step === 2 && "What is the scope and budget?"}
                {step === 3 && "Almost there — your contact details."}
              </h2>

              <div className="qz__top" style={{ marginTop: '0.5rem' }}>
                <span id="qzStep">Step {step} of 3</span>
                <div className="qz__bar" id="qzBar">
                  <i style={{ width: `${(step / 3) * 100}%`, transition: 'width 0.3s cubic-bezier(.16,1,.3,1)' }}></i>
                </div>
              </div>
            </div>

            <div className="qz__body">
              {/* STEP 1: PROJECT FOCUS */}
              {step === 1 && (
                <div className="qz__step-pane">
                  <label className="field-lbl">Select the core discipline</label>
                  <div className="qz__options" style={{ display: 'grid', gap: '10px', marginTop: '10px' }}>
                    {[
                      'Full Stack Web Application',
                      'Static / Frontend Web Application',
                      'Realistic Portraits / Creative Logo Design',
                      'IoT & Smart Farm Automation',
                      'Backend REST APIs & Databases'
                    ].map(opt => (
                      <button
                        type="button"
                        key={opt}
                        className={`qz__opt ${fit === opt ? 'selected' : ''}`}
                        onClick={() => setFit(opt)}
                        style={{
                          textAlign: 'left',
                          padding: '14px 18px',
                          borderRadius: '12px',
                          border: `1.5px solid ${fit === opt ? 'var(--foreground)' : 'var(--chip-line)'}`,
                          background: fit === opt ? 'var(--chip-bg-h)' : 'var(--chip-bg)',
                          color: 'var(--foreground)',
                          font: 'inherit',
                          fontSize: '0.95rem',
                          fontWeight: fit === opt ? 600 : 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{opt}</span>
                        {fit === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: BUDGET & TIMELINE */}
              {step === 2 && (
                <div className="qz__step-pane">
                  <label className="field-lbl">Approximate investment range</label>
                  <div className="qz__options" style={{ display: 'grid', gap: '10px', marginTop: '10px' }}>
                    {[
                      'Exploratory / Discovery Phase',
                      '₹1,000 – ₹3,000 (Small to medium scope)',
                      '₹3,000 – ₹8,000 (Standard full-stack project)',
                      '₹8,000+ (Comprehensive enterprise system)',
                      'Monthly retainership / Full-time role'
                    ].map(b => (
                      <button
                        type="button"
                        key={b}
                        className={`qz__opt ${budget === b ? 'selected' : ''}`}
                        onClick={() => setBudget(b)}
                        style={{
                          textAlign: 'left',
                          padding: '14px 18px',
                          borderRadius: '12px',
                          border: `1.5px solid ${budget === b ? 'var(--foreground)' : 'var(--chip-line)'}`,
                          background: budget === b ? 'var(--chip-bg-h)' : 'var(--chip-bg)',
                          color: 'var(--foreground)',
                          font: 'inherit',
                          fontSize: '0.95rem',
                          fontWeight: budget === b ? 600 : 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{b}</span>
                        {budget === b && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: CONTACT INFORMATION */}
              {step === 3 && (
                <div className="qz__step-pane" style={{ display: 'grid', gap: '14px' }}>
                  <div>
                    <label className="field-lbl" htmlFor="f-name">Your Name *</label>
                    <input 
                      id="f-name" 
                      type="text" 
                      required 
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Sarah Jenkins"
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid var(--chip-line)',
                        background: 'var(--field)',
                        color: 'var(--foreground)',
                        font: 'inherit',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div>
                    <label className="field-lbl" htmlFor="f-email">Email Address *</label>
                    <input 
                      id="f-email" 
                      type="email" 
                      required 
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. sarah@company.com"
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid var(--chip-line)',
                        background: 'var(--field)',
                        color: 'var(--foreground)',
                        font: 'inherit',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label className="field-lbl" htmlFor="f-phone">Phone (Optional)</label>
                      <input 
                        id="f-phone" 
                        type="tel" 
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 or country code"
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          borderRadius: '10px',
                          border: '1px solid var(--chip-line)',
                          background: 'var(--field)',
                          color: 'var(--foreground)',
                          font: 'inherit',
                          fontSize: '0.95rem'
                        }}
                      />
                    </div>
                    <div>
                      <label className="field-lbl" htmlFor="f-site">Website / Repo</label>
                      <input 
                        id="f-site" 
                        type="url" 
                        value={formData.site}
                        onChange={e => setFormData({ ...formData, site: e.target.value })}
                        placeholder="https://..."
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          borderRadius: '10px',
                          border: '1px solid var(--chip-line)',
                          background: 'var(--field)',
                          color: 'var(--foreground)',
                          font: 'inherit',
                          fontSize: '0.95rem'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="field-lbl" htmlFor="f-project">Project Brief</label>
                    <textarea 
                      id="f-project" 
                      rows="3"
                      value={formData.project}
                      onChange={e => setFormData({ ...formData, project: e.target.value })}
                      placeholder="Tell me about the goals, timeline, or core requirements..."
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid var(--chip-line)',
                        background: 'var(--field)',
                        color: 'var(--foreground)',
                        font: 'inherit',
                        fontSize: '0.95rem',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                </div>
              )}

              {error && (
                <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '12px', fontWeight: 500 }}>
                  {error}
                </p>
              )}
            </div>

            <div className="m__foot" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', alignItems: 'center' }}>
              {step > 1 ? (
                <button 
                  type="button" 
                  className="sf__ghost" 
                  onClick={handleBack}
                  style={{ padding: '0.6rem 1.4rem' }}
                >
                  ← Back
                </button>
              ) : <div></div>}

              {step < 3 ? (
                <button 
                  type="button" 
                  className="sf__btn" 
                  onClick={handleNext}
                  style={{ padding: '0.6rem 1.6rem' }}
                >
                  Continue →
                </button>
              ) : (
                <button 
                  type="submit" 
                  className="sf__btn" 
                  disabled={isSubmitting}
                  style={{ padding: '0.6rem 2rem' }}
                >
                  {isSubmitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="m__success" id="mSuccess" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', fontSize: '2rem' }}>
              ✓
            </div>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.75rem 0' }}>Thanks for reaching out!</h3>
            <p style={{ color: 'var(--muted)', maxWidth: '420px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
              I have received your project details ({fit}) and will reply directly to <b>{formData.email}</b> within 5 hours.
            </p>
            <button className="sf__btn" onClick={resetAndClose} style={{ padding: '0.75rem 2rem' }}>
              Back to Portfolio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
