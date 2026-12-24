import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

type CursorMode = 'default' | 'pointer' | 'drag' | 'text';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

function detectContextLabel(el: HTMLElement | null): string | null {
  if (!el) return null;

  const explicit = el.closest('[data-cursor]')?.getAttribute('data-cursor');
  if (explicit) return explicit.slice(0, 12).toUpperCase();

  if (el.closest('[role="slider"]')) return 'DRAG';

  const interactive = el.closest('a, button, [role="button"], [role="tab"], [role="option"]') as HTMLElement | null;
  if (!interactive) return null;

  const text = (interactive.textContent || interactive.getAttribute('aria-label') || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (text.includes('view property') || text.includes('expand') || text.includes('inspect')) return 'VIEW';
  if (text.includes('inquire') || text.includes('enquire') || text.includes('express interest')) return 'INQUIRE';
  if (text.includes('send') || text.includes('transmit')) return 'SEND';
  if (text.includes('copy')) return 'COPY';
  if (text.includes('close')) return 'CLOSE';
  if (text.includes('explore') || text.includes('open marketplace')) return 'OPEN';
  return null;
}

export const SurveyCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState<string | null>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const rippleIdRef = useRef(0);
  const lastXRef = useRef(-120);
  const settleTimerRef = useRef<number | null>(null);

  // Instant 1:1 tracking for crisp zero-lag arrow tip
  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  // Subtle horizontal velocity tilt so the pointer feels weighted & physical
  const tilt = useSpring(0, { stiffness: 260, damping: 22, mass: 0.4 });

  // Silky lagging sapphire beacon aura
  const auraX = useSpring(rawX, { stiffness: 160, damping: 24, mass: 0.55 });
  const auraY = useSpring(rawY, { stiffness: 160, damping: 24, mass: 0.55 });

  // Smooth spring follower for contextual glass action pill
  const pillX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.38 });
  const pillY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.38 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    let lastMode: CursorMode = 'default';
    let lastLabel: string | null = null;

    const onMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const dx = x - lastXRef.current;
      lastXRef.current = x;

      rawX.set(x);
      rawY.set(y);
      setVisible((v) => (v ? v : true));

      // Gentle dynamic banking tilt proportional to horizontal swipe
      const clampedTilt = Math.max(-14, Math.min(14, dx * 0.55));
      tilt.set(clampedTilt);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(() => tilt.set(0), 70);

      const target = e.target as HTMLElement | null;
      let nextMode: CursorMode = 'default';
      if (target?.closest('input, textarea, [contenteditable="true"]')) {
        nextMode = 'text';
      } else if (target?.closest('[role="slider"]')) {
        nextMode = 'drag';
      } else if (
        target?.closest('a, button, [role="button"], [role="tab"], [role="option"], label')
      ) {
        nextMode = 'pointer';
      }

      const nextLabel = nextMode === 'text' ? null : detectContextLabel(target);

      if (nextMode !== lastMode) {
        lastMode = nextMode;
        setMode(nextMode);
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const onDown = (e: MouseEvent) => {
      setPressed(true);
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea')) return;

      const id = ++rippleIdRef.current;
      setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 480);
    };

    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [rawX, rawY, tilt]);

  if (!enabled) return null;

  const isPointer = mode === 'pointer';
  const isDrag = mode === 'drag';
  const isText = mode === 'text';
  const hasLabel = Boolean(label) && !isText;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
    >
      {/* Click Ripple Feedback Ring */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ scale: 0.25, opacity: 0.85 }}
            animate={{ scale: 2.1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
            style={{ left: r.x, top: r.y }}
            className="fixed -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.75)]"
          />
        ))}
      </AnimatePresence>

      {/* Soft Sapphire Spotlight Halo following cursor */}
      <motion.div
        className="fixed top-0 left-0 will-change-transform"
        style={{ x: auraX, y: auraY }}
        animate={{
          opacity: visible ? (isText ? 0 : isPointer || isDrag ? 0.72 : 0.42) : 0,
          scale: isPointer || isDrag ? 1.35 : 1,
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="-translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.34)_0%,rgba(10,108,255,0.14)_46%,transparent_72%)] blur-lg" />
      </motion.div>

      {/* Sculpted VEST Stealth Chevron Arrowhead (hotspot pinned precisely at tip 0,0) */}
      <motion.div
        className="fixed top-0 left-0 will-change-transform origin-top-left"
        style={{ x: rawX, y: rawY, rotate: tilt }}
        animate={{
          opacity: visible ? (isText ? 0 : 1) : 0,
          scale: pressed ? 0.84 : isPointer || isDrag ? 1.14 : 1,
        }}
        transition={{
          scale: { type: 'spring', stiffness: 420, damping: 24 },
          opacity: { duration: 0.12 },
        }}
      >
        <svg
          width="30"
          height="32"
          viewBox="0 0 30 32"
          fill="none"
          className="-translate-x-[2px] -translate-y-[2px] overflow-visible"
          style={{
            filter:
              isPointer || isDrag
                ? 'drop-shadow(0 0 10px rgba(0, 184, 255, 0.95)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.75))'
                : 'drop-shadow(0 0 7px rgba(0, 184, 255, 0.65)) drop-shadow(0 3px 8px rgba(0, 0, 0, 0.8))',
          }}
        >
          <defs>
            <linearGradient id="vest-cursor-fill" x1="2" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor={isPointer || isDrag ? '#00D0FF' : '#DCEBFF'} />
              <stop offset="100%" stopColor="#0A6CFF" />
            </linearGradient>
          </defs>
          {/* Outer dark contrast rim + crisp white/sapphire stealth blade */}
          <path
            d="M3.2 2.6L25.6 13.8C26.7 14.35 26.55 15.95 25.35 16.3L16.2 18.95L12.6 27.65C12.1 28.85 10.4 28.8 9.95 27.55L2.1 4.4C1.7 3.2 2.1 2.05 3.2 2.6Z"
            fill="url(#vest-cursor-fill)"
            stroke="#020408"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Razor neon-blue inner spine highlight */}
          <path
            d="M4.2 4.3L15.1 17.6"
            stroke={isPointer || isDrag ? '#FFFFFF' : '#00B8FF'}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      </motion.div>

      {/* Offset High-Contrast Contextual Pill (never covers the button under your arrow tip!) */}
      <motion.div
        className="fixed top-0 left-0 will-change-transform"
        style={{ x: pillX, y: pillY }}
        animate={{
          opacity: visible && hasLabel ? 1 : 0,
          scale: hasLabel ? (pressed ? 0.92 : 1) : 0.72,
        }}
        transition={{
          scale: { type: 'spring', stiffness: 380, damping: 26 },
          opacity: { duration: 0.14 },
        }}
      >
        <div className="translate-x-5 translate-y-6 rounded-full p-[1.5px] bg-[linear-gradient(135deg,#FFFFFF_0%,#00B8FF_55%,#0A6CFF_100%)] shadow-[0_10px_28px_-4px_rgba(0,184,255,0.65)]">
          <div className="px-3 py-1 rounded-full bg-void/95 backdrop-blur-xl flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(0,184,255,1)]" />
            <span className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-ice-white uppercase">
              {label}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
