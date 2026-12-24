import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const AtmosphericLayers: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const flareARef = useRef<HTMLDivElement>(null);
  const flareBRef = useRef<HTMLDivElement>(null);
  const beamARef = useRef<HTMLDivElement>(null);
  const beamBRef = useRef<HTMLDivElement>(null);
  const compassOuterRef = useRef<SVGSVGElement>(null);
  const compassInnerRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      if (flareARef.current) {
        gsap.to(flareARef.current, {
          yPercent: 42,
          xPercent: -16,
          scale: 1.2,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.8,
          },
        });
      }
      if (flareBRef.current) {
        gsap.to(flareBRef.current, {
          yPercent: -48,
          xPercent: 18,
          scale: 1.28,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.0,
          },
        });
      }
      // Opposing diagonal volumetric light shafts crossing behind translucent chapters
      if (beamARef.current) {
        gsap.fromTo(
          beamARef.current,
          { xPercent: -40, opacity: 0.2 },
          {
            xPercent: 55,
            opacity: 0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.7,
            },
          }
        );
      }
      if (beamBRef.current) {
        gsap.fromTo(
          beamBRef.current,
          { xPercent: 45, opacity: 0.14 },
          {
            xPercent: -45,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.9,
            },
          }
        );
      }
      // Counter-rotating astronomical survey compass ticks
      if (compassOuterRef.current) {
        gsap.to(compassOuterRef.current, {
          rotation: 110,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        });
      }
      if (compassInnerRef.current) {
        gsap.to(compassInnerRef.current, {
          rotation: -140,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.9,
          },
        });
      }
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // 72 precision degree tick marks around the optical compass reticle
  const ticks = Array.from({ length: 72 });

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
    >
      {/* Sculpted Sapphire Anisotropic Atmospheric Glows */}
      <div
        ref={flareARef}
        className="absolute -top-[16vh] right-[-10vw] w-[62vw] h-[52vw] max-w-[920px] max-h-[760px] rounded-full bg-[radial-gradient(ellipse,rgba(10,108,255,0.34)_0%,rgba(6,38,108,0.12)_45%,transparent_72%)] blur-3xl mix-blend-screen will-change-transform"
      />
      <div
        ref={flareBRef}
        className="absolute top-[42vh] -left-[16vw] w-[58vw] h-[48vw] max-w-[840px] max-h-[700px] rounded-full bg-[radial-gradient(ellipse,rgba(0,196,255,0.26)_0%,rgba(8,46,122,0.10)_48%,transparent_74%)] blur-3xl mix-blend-screen will-change-transform"
      />

      {/* Opposing Diagonal Volumetric Light Shafts */}
      <div
        ref={beamARef}
        className="absolute -inset-y-24 left-0 w-[38vw] -skew-x-[24deg] bg-[linear-gradient(90deg,transparent_0%,rgba(10,108,255,0.05)_36%,rgba(0,196,255,0.16)_50%,rgba(10,108,255,0.04)_64%,transparent_100%)] will-change-transform"
      />
      <div
        ref={beamBRef}
        className="absolute -inset-y-24 right-0 w-[26vw] skew-x-[20deg] bg-[linear-gradient(90deg,transparent_0%,rgba(142,216,255,0.05)_40%,rgba(0,184,255,0.12)_50%,transparent_66%)] will-change-transform"
      />

      {/* Precision Counter-Rotating Survey Compass Reticles (Desktop) */}
      <div className="hidden md:flex absolute inset-0 items-center justify-center opacity-70">
        <svg
          ref={compassOuterRef}
          viewBox="0 0 600 600"
          className="w-[82vmin] h-[82vmin] will-change-transform"
        >
          <circle
            cx="300"
            cy="300"
            r="278"
            fill="none"
            stroke="rgba(142, 216, 255, 0.08)"
            strokeWidth="1"
          />
          {ticks.map((_, i) => {
            const major = i % 6 === 0;
            const angle = (i * 5 * Math.PI) / 180;
            const r1 = major ? 262 : 270;
            const r2 = 278;
            return (
              <line
                key={i}
                x1={300 + Math.cos(angle) * r1}
                y1={300 + Math.sin(angle) * r1}
                x2={300 + Math.cos(angle) * r2}
                y2={300 + Math.sin(angle) * r2}
                stroke={major ? 'rgba(0, 184, 255, 0.24)' : 'rgba(142, 216, 255, 0.09)'}
                strokeWidth={major ? '1.3' : '0.8'}
              />
            );
          })}
          {/* Cardinal neon tracer arcs */}
          <path
            d="M 300 22 A 278 278 0 0 1 460 72"
            fill="none"
            stroke="rgba(0, 208, 255, 0.34)"
            strokeWidth="1.6"
          />
          <path
            d="M 300 578 A 278 278 0 0 1 140 528"
            fill="none"
            stroke="rgba(10, 108, 255, 0.38)"
            strokeWidth="1.6"
          />
        </svg>

        <svg
          ref={compassInnerRef}
          viewBox="0 0 400 400"
          className="absolute w-[56vmin] h-[56vmin] will-change-transform"
        >
          <circle
            cx="200"
            cy="200"
            r="176"
            fill="none"
            stroke="rgba(0, 184, 255, 0.12)"
            strokeWidth="1"
            strokeDasharray="6 14"
          />
          <circle
            cx="200"
            cy="200"
            r="138"
            fill="none"
            stroke="rgba(142, 216, 255, 0.06)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Subtle architectural perspective vignette keeping foreground text crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_88%_82%_at_50%_50%,transparent_28%,rgba(1,3,8,0.62)_100%)]" />
    </div>
  );
};
