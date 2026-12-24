import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Layers, Lock } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticAction, KineticRibbon } from '../ui/MotionPrimitives';
import { HeroGlitchMorph } from '../ui/HeroGlitchMorph';
import { useExperienceProfile } from '../../hooks/useExperienceProfile';
// OPTION 1 (kept intact for easy rollback):
// import { HolographicLayersStage } from '../three/HolographicLayersStage';
// OPTION 2 (active — scroll-driven 3D holographic shard matrix):
import { HolographicShardMatrix } from '../three/HolographicShardMatrix';

gsap.registerPlugin(ScrollTrigger);

interface Centerpiece {
  id: string;
  label: string;
  caption: string;
  image: string;
  alt: string;
  haloColor: string;
  biasX: number;
  biasY: number;
}

const CENTERPIECES: Centerpiece[] = [
  // PREVIOUS CORE IMAGE (commented for easy rollback):
  // {
  //   id: 'core',
  //   label: 'Core',
  //   caption: 'OBS-01 · 720-Shard Holographic Monolith',
  //   image: '/assets/vest-hero-obsidian.jpg',
  //   alt: 'Scroll-assembled holographic shard matrix reconstruction of a cantilevered obsidian and smoked sapphire monolith',
  //   haloColor: 'rgba(10, 108, 255, 0.34)',
  //   biasX: 0.56,
  //   biasY: 0.52,
  // },
  {
    id: 'core',
    label: 'Core',
    caption: 'BLP-01 · Holographic Blueprint Architecture',
    image: '/assets/blueprint-structure.jpg',
    alt: 'Scroll-assembled holographic shard matrix reconstruction of a glowing cyan architectural wireframe building on obsidian ground',
    haloColor: 'rgba(0, 184, 255, 0.34)',
    biasX: 0.5,
    biasY: 0.44,
  },
  {
    id: 'vault',
    label: 'Vault',
    caption: 'STR-05 · Proof of Ownership Vault',
    image: '/assets/vest-proof-strata.jpg',
    alt: 'Scroll-assembled holographic shard matrix reconstruction of a titanium and smoked sapphire glass vault',
    haloColor: 'rgba(0, 184, 255, 0.30)',
    biasX: 0.5,
    biasY: 0.52,
  },
  {
    id: 'cadastre',
    label: 'Cadastre',
    caption: 'TOP-09 · Digital Land Horizon',
    image: '/assets/vest-horizon-finale.jpg',
    alt: 'Scroll-assembled holographic shard matrix reconstruction of an obsidian digital topographic parcel horizon',
    haloColor: 'rgba(28, 126, 255, 0.28)',
    biasX: 0.5,
    biasY: 0.42,
  },
];

export const HeroSection: React.FC<{
  onNavigate: (href: string) => void;
  reducedMotion: boolean;
}> = ({ onNavigate, reducedMotion }) => {
  const { webglSupported } = useExperienceProfile();
  const sectionRef = useRef<HTMLElement>(null);
  const ghostWordRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressLabelRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const assembleProgressRef = useRef(0);
  const layerModeRef = useRef<'scroll' | 'assembled' | 'exploded'>('scroll');

  const [modeIdx, setModeIdx] = useState(0);
  const [layerMode, setLayerMode] = useState<'scroll' | 'assembled' | 'exploded'>('scroll');
  const [lensPos, setLensPos] = useState({ px: 58, py: 42 });
  const active = CENTERPIECES[modeIdx];

  useEffect(() => {
    layerModeRef.current = layerMode;
  }, [layerMode]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia();

    const setupPin = (scrollDist: number) => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${scrollDist}`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onUpdate: (self) => {
            // Map 0 -> 82% of the hero pin linearly to 0 -> 1 shard assembly;
            // hold crisp 100% locked from 82% -> 100% before releasing into the page!
            const pct = Math.min(1, self.progress / 0.82);
            assembleProgressRef.current = pct;

            // Update subtle progress HUD directly without triggering React re-renders
            const whole = Math.round(pct * 100);
            if (progressBarRef.current) {
              progressBarRef.current.style.width = `${whole}%`;
            }
            if (progressLabelRef.current) {
              progressLabelRef.current.textContent =
                whole >= 99
                  ? 'ASSEMBLED · 100%'
                  : `SCROLL TO ASSEMBLE · ${String(whole).padStart(2, '0')}%`;
            }

            // If user had clicked Explode/Lock preview and starts scrolling again, smoothly hand control back to scroll
            if (layerModeRef.current !== 'scroll' && self.direction !== 0) {
              layerModeRef.current = 'scroll';
              setLayerMode('scroll');
            }
          },
        });

        if (ghostWordRef.current) {
          gsap.to(ghostWordRef.current, {
            xPercent: -8,
            opacity: 0.12,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: `+=${scrollDist}`,
              scrub: 0.6,
            },
          });
        }
      }, sectionRef);

      return () => ctx.revert();
    };

    mm.add('(min-width: 1024px)', () => setupPin(1150));
    mm.add('(max-width: 1023px)', () => setupPin(720));

    return () => mm.revert();
  }, [reducedMotion]);

  const handleMouse = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    pointerRef.current.x = nx * 2 - 1;
    pointerRef.current.y = ny * 2 - 1;
    setLensPos({ px: nx * 100, py: ny * 100 });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouse}
      className="relative z-20 min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#020408]"
    >
      {/* PURE OPAQUE STUDIO STAGE (Global WebGL aurora remains 100% hidden inside Hero) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#020408]">
        {/* Dynamic Deep Sapphire Halo */}
        <motion.div
          animate={{
            background: `radial-gradient(ellipse 56% 52% at 54% 44%, ${active.haloColor} 0%, rgba(6, 22, 58, 0.24) 45%, transparent 74%)`,
          }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        />

        {/* Giant Outlined Architectural Watermark sitting BEHIND the Holographic Shards */}
        <div
          ref={ghostWordRef}
          className="absolute inset-x-0 top-[14vh] sm:top-[12vh] flex justify-center overflow-hidden will-change-transform"
        >
          <span className="font-display font-bold uppercase whitespace-nowrap text-[clamp(7.5rem,27vw,26rem)] leading-[0.82] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgba(142,216,255,0.08)] select-none">
            VEST
          </span>
        </div>

        {/* Concentric Calibration Reticle */}
        <div className="hidden md:flex absolute inset-0 items-center justify-center">
          <div className="w-[74vmin] h-[74vmin] rounded-full border border-ice-blue/[0.06] relative">
            <div className="absolute inset-[13%] rounded-full border border-dashed border-neon-blue/[0.08]" />
          </div>
        </div>
      </div>

      {/*
        OPTION 1 — 6-Layer GLSL Holographic Depth Reconstruction (kept commented for easy rollback):
        <div className="absolute inset-0 z-[2] pointer-events-none">
          <HolographicLayersStage
            imageUrl={active.image}
            alt={active.alt}
            mode={layerMode === 'exploded' ? 'exploded' : 'assembled'}
            scrollOutProgress={assembleProgressRef}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            webglSupported={webglSupported}
            focusBiasX={active.biasX}
            focusBiasY={active.biasY}
          />
        </div>
      */}

      {/* OPTION 2 (ACTIVE): SCROLL-DRIVEN 3D HOLOGRAPHIC SHARD MATRIX (720 instanced tiles) */}
      <div className="absolute inset-0 z-[2] pointer-events-none">
        <HolographicShardMatrix
          imageUrl={active.image}
          alt={active.alt}
          mode={layerMode}
          assembleProgressRef={assembleProgressRef}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
          webglSupported={webglSupported}
          focusBiasX={active.biasX}
          focusBiasY={active.biasY}
        />
      </div>

      {/* Optical Cursor Light & Readability Gradient Overlay */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3]">
        <div
          className="absolute inset-0 transition-[background] duration-300"
          style={{
            background: `radial-gradient(500px circle at ${lensPos.px}% ${lensPos.py}%, rgba(0, 184, 255, 0.11), transparent 62%)`,
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_92%_78%_at_50%_40%,transparent_24%,rgba(2,4,8,0.82)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#020408] via-[#020408]/76 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#020408]/82 to-transparent" />
        <div className="grain-layer absolute inset-0" />
      </div>

      {/* Flanking Micro-Specs */}
      <div
        aria-hidden="true"
        className="hidden xl:flex absolute left-8 top-1/2 -translate-y-1/2 z-20 flex-col gap-6 font-mono text-[10px] tracking-[0.2em] text-ice-blue/65 uppercase pointer-events-none"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-text/75 text-[9px]">Max Supply</span>
          <span className="text-ice-white tabular-nums">1,000,000,000</span>
        </div>
        <div className="w-6 h-px bg-rule-strong" />
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-text/75 text-[9px]">Ecosystem</span>
          <span className="text-ice-white">7 Protocol Pillars</span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 z-20 flex-col items-end text-right gap-6 font-mono text-[10px] tracking-[0.2em] text-ice-blue/65 uppercase pointer-events-none"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-text/75 text-[9px]">Assembly</span>
          <span className="text-ice-white">720 Shards</span>
        </div>
        <div className="w-6 h-px bg-rule-strong" />
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-text/75 text-[9px]">Horizon</span>
          <span className="text-ice-white tabular-nums">2025 → 2027</span>
        </div>
      </div>

      {/* Top Breathing Spacer + Live Scroll-Assembly Indicator Pill */}
      <div className="h-28 sm:h-28 relative z-20 flex items-center justify-center px-2 sm:px-5 pt-8 sm:pt-0">
        {!reducedMotion && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="inline-flex max-w-[calc(100vw-1rem)] items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3.5 py-1.5 rounded-full bg-void/55 backdrop-blur-md border border-rule"
          >
            <div className="w-7 sm:w-16 shrink-0 h-[2px] rounded-full bg-rule overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-electric-blue to-neon-blue w-0"
              />
            </div>
            <span
              ref={progressLabelRef}
              className="font-mono text-[7px] sm:text-[9px] tracking-[0.04em] sm:tracking-[0.16em] text-ice-blue/90 uppercase tabular-nums whitespace-nowrap"
            >
              SCROLL TO ASSEMBLE · 00%
            </span>
          </motion.div>
        )}
      </div>

      {/* Lower-Stage Full-Width Cinema Typography & Action Controls */}
      <div className="relative z-20 w-full max-w-[1460px] mx-auto px-5 sm:px-8 lg:px-12 mt-auto pt-[22vh] sm:pt-[26vh] pb-8 sm:pb-10 flex flex-col gap-8">
        <HeroGlitchMorph reducedMotion={reducedMotion} />

        {/* Bottom 3-Zone Poster Action Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.45 }}
          className="pt-6 border-t border-ice-white/12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          {/* Left: Concise Mission Statement */}
          <p className="lg:col-span-4 text-sm sm:text-[15px] text-ice-white/74 leading-relaxed text-center lg:text-left max-w-md mx-auto lg:mx-0">
            Connecting physical real-world property ownership with cryptographic Proof of
            Ownership, Property NFTs, and Layer 1 digital settlement.
          </p>

          {/* Center: Dual Magnetic Rounded CTAs */}
          <div className="lg:col-span-4 flex flex-wrap items-center justify-center gap-3">
            <MagneticAction
              href="#ecosystem"
              onClick={() => onNavigate('#ecosystem')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue text-void hover:brightness-110 transition-all font-mono text-xs font-semibold tracking-[0.15em] uppercase shadow-[0_12px_40px_-8px_rgba(0,184,255,0.6)]"
            >
              <span>Explore Ecosystem</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticAction>
            <MagneticAction
              href="#chamber"
              onClick={() => onNavigate('#chamber')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-void/65 backdrop-blur-xl border border-rule-strong/55 hover:border-neon-blue hover:bg-electric-blue/15 text-ice-white transition-all font-mono text-xs font-medium tracking-[0.14em] uppercase"
            >
              <span>Proof Vault</span>
              <ArrowDownRight className="w-4 h-4 text-neon-blue" />
            </MagneticAction>
          </div>

          {/* Right: Optional Manual Peek Override + Centerpiece Switcher */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-2">
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
              <div className="inline-flex p-1 rounded-full bg-void/72 backdrop-blur-xl border border-rule-strong/45 gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setLayerMode((m) => (m === 'exploded' ? 'scroll' : 'exploded'))
                  }
                  aria-pressed={layerMode === 'exploded'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.08em] uppercase transition-all ${
                    layerMode === 'exploded'
                      ? 'bg-gradient-to-r from-electric-blue to-neon-blue text-void font-semibold'
                      : 'text-ice-blue hover:text-ice-white hover:bg-midnight-blue/50'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>{layerMode === 'exploded' ? 'Auto' : 'Explode'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLayerMode((m) => (m === 'assembled' ? 'scroll' : 'assembled'))
                  }
                  aria-pressed={layerMode === 'assembled'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.08em] uppercase transition-all ${
                    layerMode === 'assembled'
                      ? 'bg-gradient-to-r from-electric-blue to-neon-blue text-void font-semibold'
                      : 'text-ice-blue hover:text-ice-white hover:bg-midnight-blue/50'
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  <span>{layerMode === 'assembled' ? 'Auto' : 'Lock'}</span>
                </button>
              </div>

              {/* Core / Vault / Cadastre Switcher */}
              <div
                role="tablist"
                aria-label="Switch hero visual centerpiece"
                className="inline-flex p-1 rounded-full bg-void/72 backdrop-blur-xl border border-rule-strong/45 gap-1"
              >
                {CENTERPIECES.map((c, idx) => {
                  const isActive = idx === modeIdx;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setModeIdx(idx)}
                      className={`relative px-3 py-1.5 rounded-full font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                        isActive ? 'text-void font-semibold' : 'text-ice-blue/75 hover:text-ice-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-mode-switch"
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-ice-blue to-neon-blue shadow-[0_0_16px_rgba(0,184,255,0.45)]"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Kinetic Ticker Ribbon */}
      <div className="relative z-20">
        <KineticRibbon
          items={[
            "VEST // VINCI'S ESTATE",
            'LAYER 1 REAL ESTATE PROTOCOL',
            'PROOF OF OWNERSHIP',
            'PROPERTY NFTS',
            '$VEST UTILITY TOKEN',
            '$VEST STABLE (PROPOSED)',
            'DECENTRALIZED MARKETPLACE',
            'VEST WALLET & CARD',
          ]}
        />
      </div>
    </section>
  );
};
