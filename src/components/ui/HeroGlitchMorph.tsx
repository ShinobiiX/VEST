import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface HeroGlitchMorphProps {
  reducedMotion?: boolean;
}

type Phase = 'headline' | 'to-vest' | 'vest' | 'to-headline';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ$0123456789/#*';
const LINE_1_TARGET = 'LAND VERIFIED';
const LINE_2_TARGET = 'ON-CHAIN.';
const VEST_TARGET = '$VEST';

function scrambleText(target: string, settle: number) {
  return target
    .split('')
    .map((ch, idx) => {
      if (ch === ' ') return ' ';
      const threshold = idx / Math.max(target.length, 1);
      if (settle >= threshold * 0.65 + 0.35) return ch;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    })
    .join('');
}

export const HeroGlitchMorph: React.FC<HeroGlitchMorphProps> = ({
  reducedMotion = false,
}) => {
  const [phase, setPhase] = useState<Phase>('headline');
  const [progress, setProgress] = useState(0); // 0..1 within active transition
  const [line1, setLine1] = useState(LINE_1_TARGET);
  const [line2, setLine2] = useState(LINE_2_TARGET);
  const [vestText, setVestText] = useState(VEST_TARGET);

  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;

    const clearAll = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const runTransition = (
      durationMs: number,
      mode: 'to-vest' | 'to-headline',
      onDone: () => void
    ) => {
      setPhase(mode);
      setProgress(0);
      const start = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / durationMs);
        setProgress(t);

        if (mode === 'to-vest') {
          if (t < 0.5) {
            setLine1(scrambleText(LINE_1_TARGET, 1 - t * 2));
            setLine2(scrambleText(LINE_2_TARGET, 1 - t * 2));
          } else {
            setVestText(scrambleText(VEST_TARGET, (t - 0.5) * 2));
          }
        } else {
          if (t < 0.5) {
            setVestText(scrambleText(VEST_TARGET, 1 - t * 2));
          } else {
            setLine1(scrambleText(LINE_1_TARGET, (t - 0.5) * 2));
            setLine2(scrambleText(LINE_2_TARGET, (t - 0.5) * 2));
          }
        }

        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          setLine1(LINE_1_TARGET);
          setLine2(LINE_2_TARGET);
          setVestText(VEST_TARGET);
          setProgress(0);
          onDone();
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const cycle = () => {
      if (cancelled) return;
      setPhase('headline');
      timerRef.current = window.setTimeout(() => {
        if (cancelled) return;
        runTransition(540, 'to-vest', () => {
          if (cancelled) return;
          setPhase('vest');
          timerRef.current = window.setTimeout(() => {
            if (cancelled) return;
            runTransition(540, 'to-headline', () => {
              if (cancelled) return;
              cycle();
            });
          }, 2800);
        });
      }, 3600);
    };

    timerRef.current = window.setTimeout(cycle, 1100);

    return () => {
      cancelled = true;
      clearAll();
    };
  }, [reducedMotion]);

  const isGlitching = phase === 'to-vest' || phase === 'to-headline';
  const intensity = isGlitching ? Math.sin(progress * Math.PI) : 0;
  const ghostOffset = Math.round(intensity * 15);

  // Clean hard handoff right at midpoint (t = 0.5) so the two phrases never blur together
  const headlineVisible =
    phase === 'headline' ||
    (phase === 'to-vest' && progress < 0.5) ||
    (phase === 'to-headline' && progress >= 0.5);

  const vestVisible = !headlineVisible;
  const vestLocked = phase === 'vest';

  return (
    <div className="relative w-full flex items-center justify-center">
      {/* Screen-reader accessible unified heading */}
      <h1 className="sr-only">$VEST — Land Verified On-Chain.</h1>

      {/* Fixed-height visual morph stage — prevents any vertical layout shift */}
      <div
        aria-hidden="true"
        className="relative w-full min-h-[2.05em] sm:min-h-[1.92em] flex items-center justify-center font-display font-bold uppercase text-[clamp(2.9rem,8.6vw,8rem)] leading-[0.92] tracking-[-0.035em] select-none"
      >
        {/* Horizontal electric lidar slice flashing across the text during glitch */}
        {isGlitching && (
          <div
            className="pointer-events-none absolute inset-x-[6%] sm:inset-x-[16%] h-[2px] z-30 bg-gradient-to-r from-transparent via-ice-white to-transparent shadow-[0_0_26px_rgba(0,184,255,1)]"
            style={{
              top: `${50 + Math.sin(progress * Math.PI * 5) * 32}%`,
              opacity: intensity * 0.95,
            }}
          />
        )}

        {/* Ambient sapphire flare surging behind $VEST */}
        <motion.div
          animate={{
            opacity: vestLocked ? 0.92 : isGlitching ? intensity * 0.55 : 0,
            scale: vestLocked ? 1 : 0.84,
          }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute w-[min(80vw,680px)] h-[180px] sm:h-[270px] rounded-full bg-[radial-gradient(ellipse,rgba(0,184,255,0.34)_0%,rgba(10,108,255,0.14)_44%,transparent_72%)] blur-3xl"
        />

        {/* LAYER 1: LAND VERIFIED / ON-CHAIN. */}
        <motion.div
          initial={reducedMotion ? false : { y: 34, opacity: 0 }}
          animate={{
            opacity: headlineVisible ? 1 : 0,
            scale: headlineVisible ? 1 : 0.96,
            y: headlineVisible ? 0 : -6,
          }}
          transition={{
            duration: isGlitching ? 0.06 : 0.42,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative flex flex-col items-center text-center will-change-transform"
        >
          <span className="block text-ice-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
            {line1}
          </span>
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-neon-blue to-electric-blue">
            {line2}
          </span>

          {isGlitching && headlineVisible && (
            <>
              <span
                className="pointer-events-none absolute inset-0 flex flex-col items-center text-center text-neon-blue/85"
                style={{
                  transform: `translate3d(${ghostOffset}px, -2px, 0)`,
                  clipPath: 'inset(12% 0 46% 0)',
                }}
              >
                <span className="block">{line1}</span>
                <span className="block">{line2}</span>
              </span>
              <span
                className="pointer-events-none absolute inset-0 flex flex-col items-center text-center text-ice-white/80"
                style={{
                  transform: `translate3d(${-ghostOffset}px, 2px, 0)`,
                  clipPath: 'inset(52% 0 10% 0)',
                }}
              >
                <span className="block">{line1}</span>
                <span className="block">{line2}</span>
              </span>
            </>
          )}
        </motion.div>

        {/* LAYER 2: MONUMENTAL $VEST */}
        <motion.div
          animate={{
            opacity: vestVisible ? 1 : 0,
            scale: vestVisible ? 1 : 0.94,
          }}
          transition={{
            duration: isGlitching ? 0.06 : 0.38,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-0 flex flex-col items-center justify-center will-change-transform"
        >
          <div className="relative flex items-baseline justify-center font-display font-bold leading-[0.86] tracking-[-0.04em] text-[clamp(4.4rem,14.5vw,13.2rem)]">
            <span className="text-neon-blue drop-shadow-[0_0_38px_rgba(0,184,255,0.78)]">
              {vestText.slice(0, 1)}
            </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-ice-white via-ice-blue to-electric-blue drop-shadow-[0_14px_45px_rgba(0,0,0,0.85)]">
              {vestText.slice(1)}
            </span>

            {isGlitching && vestVisible && (
              <>
                <span
                  className="pointer-events-none absolute inset-0 flex items-baseline justify-center text-neon-blue/85"
                  style={{
                    transform: `translate3d(${-ghostOffset}px, -3px, 0)`,
                    clipPath: 'inset(10% 0 54% 0)',
                  }}
                >
                  {vestText}
                </span>
                <span
                  className="pointer-events-none absolute inset-0 flex items-baseline justify-center text-ice-white/80"
                  style={{
                    transform: `translate3d(${ghostOffset}px, 3px, 0)`,
                    clipPath: 'inset(56% 0 8% 0)',
                  }}
                >
                  {vestText}
                </span>
              </>
            )}
          </div>

          {/* Crisp glowing underline anchor beneath $VEST */}
          <motion.span
            animate={{
              scaleX: vestLocked ? 1 : 0,
              opacity: vestLocked ? 1 : 0,
            }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 sm:mt-4 h-[2px] w-36 sm:w-56 origin-center rounded-full bg-gradient-to-r from-transparent via-neon-blue to-transparent shadow-[0_0_18px_rgba(0,184,255,0.95)]"
          />
        </motion.div>
      </div>
    </div>
  );
};
