import React, { useEffect, useState } from 'react';

export default function DoorCursor({ disabled = false }) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (disabled) {
      setVisible(false);
    }
  }, [disabled]);

  useEffect(() => {
    const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

    const handlePointerMove = (e) => {
      if (disabled || !fineHover.matches || e.pointerType === 'touch') {
        setVisible(false);
        return;
      }

      const doorway = e.target instanceof Element ? e.target.closest('.doorway') : null;
      if (doorway) {
        setPos({ x: e.clientX, y: e.clientY });
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    const handleHide = () => setVisible(false);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleHide);
    window.addEventListener('blur', handleHide);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleHide);
      window.removeEventListener('blur', handleHide);
    };
  }, [disabled]);

  return (
    <div
      className={`door-cursor ${visible ? 'on' : ''}`}
      id="doorCursor"
      aria-hidden="true"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      }}
    >
      Click to enter
    </div>
  );
}
