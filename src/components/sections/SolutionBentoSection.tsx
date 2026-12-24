import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { SOLUTION_PILLARS } from '../../data/vestData';
import { DigitalTwinWipe } from '../ui/DigitalTwinWipe';

gsap.registerPlugin(ScrollTrigger);

interface BentoShellProps {
  className?: string;
  featured?: boolean;
  stackIndex?: number;
  children: React.ReactNode;
}

const BentoShell: React.FC<BentoShellProps> = ({
  className = '',
  featured = false,
  stackIndex = 0,
  children,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current || e.pointerType !== 'mouse') return;
    const r = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    cardRef.current.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handleMove}
      initial={{ opacity: 0, y: 32, scale: 0.96, rotateX: 3 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        x: { type: 'spring', stiffness: 600, damping: 42, mass: 0.65 },
        y: { type: 'spring', stiffness: 600, damping: 42, mass: 0.65 },
        scale: { type: 'spring', stiffness: 600, damping: 42, mass: 0.65 },
        opacity: { duration: 0 },
        default: { duration: 0.62, delay: stackIndex * 0.1, ease: [0.16, 1, 0.3, 1] },
      }}
      className={`group relative rounded-3xl p-[1px] transition-transform duration-300 hover:-translate-y-1 ${
        featured
          ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.65)_0%,rgba(0,184,255,0.35)_38%,rgba(10,108,255,0.18)_75%,rgba(244,247,255,0.3)_100%)] shadow-[0_28px_80px_-24px_rgba(10,108,255,0.55)]'
          : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.28)_0%,rgba(142,216,255,0.06)_52%,rgba(10,108,255,0.22)_100%)] shadow-[0_24px_65px_-28px_rgba(0,0,0,0.85)]'
      } ${className}`}
    >
      <div
        className={`relative w-full h-full rounded-[23px] overflow-hidden flex flex-col justify-between p-6 sm:p-8 ${
          featured
            ? 'bg-[linear-gradient(145deg,#092459_0%,#06132E_58%,#030916_100%)]'
            : 'bg-[linear-gradient(155deg,#07142C_0%,#040B18_60%,#02050B_100%)]'
        }`}
      >
        {/* Cursor-tracking sapphire spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 35%), rgba(0, 184, 255, 0.16), transparent 62%)',
          }}
        />
        {/* Recessed subtle hairline frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[18px] border border-ice-white/10"
        />
        {children}
      </div>
    </motion.div>
  );
};

export const SolutionBentoSection: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const convergeRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [scanPct, setScanPct] = useState(52);
  const [activeCard, setActiveCard] = useState(0);

  const moveCard = (direction: number) => {
    const next = Math.max(0, Math.min(5, activeCard + direction));
    setActiveCard(next);
    const cards = cardsRef.current;
    const target = cards?.children[next] as HTMLElement | undefined;
    if (cards && target) cards.scrollTo({ left: target.offsetLeft - cards.offsetLeft, behavior: 'smooth' });
  };

  const [s1, s2, s3, s4, s5, s6] = SOLUTION_PILLARS;

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !convergeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        convergeRef.current,
        { opacity: 0.72, y: 18 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: convergeRef.current,
            start: 'top 90%',
            end: 'center center',
            scrub: true,
          },
        }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const scanLabel =
    scanPct > 65
      ? 'OFF-CHAIN BLUEPRINT'
      : scanPct < 35
      ? 'ON-CHAIN DIGITAL TWIN'
      : '';

  return (
    <div
      ref={wrapRef}
      id="vision"
      className="relative w-full py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-hidden bg-[radial-gradient(ellipse_90%_60%_at_50%_0%,#0D3A8F_0%,#06183A_38%,#02060F_78%,#020408_100%)] border-t border-ice-blue/25"
    >
      {/* Layered Sapphire Atmospheric Blooms & Subtle Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[980px] h-[460px] rounded-full bg-[radial-gradient(ellipse,rgba(10,108,255,0.42)_0%,rgba(0,184,255,0.14)_40%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[8%] -right-[10%] w-[640px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.22)_0%,transparent_70%)] blur-3xl"
      />
      <div
        className="cadastre-grid absolute inset-0 opacity-25 pointer-events-none"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 35%, black 25%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, black 25%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-12 lg:gap-16">
        {/* ─── Top Chapter Stamp ─── */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ice-blue/20 pb-3.5 font-mono text-[11px] tracking-[0.2em] uppercase">
          <span className="text-ice-white">The VEST Solution</span>
        </div>

        {/* ─── Monumental Editorial Header ─── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div ref={convergeRef} className="will-change-transform origin-left">
            <h2 className="font-display font-bold uppercase text-[clamp(2.2rem,5.6vw,4.8rem)] leading-[0.94] tracking-[-0.03em] text-ice-white">
              PHYSICAL ASSETS.
              <br />
              <span className="text-stroke-blue">CRYPTOGRAPHIC</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-ice-blue to-electric-blue">
                SETTLEMENT.
              </span>
            </h2>
          </div>

          <p className="text-base sm:text-lg text-ice-white/75 max-w-md leading-relaxed lg:pb-2">
            Six interconnected infrastructure layers built to bridge verifiable real-world
            property documentation with programmable digital ownership.
          </p>
        </div>

        {/* ─── Elevated Optical Digital Twin Scanner Module ─── */}
        <div className="rounded-3xl border border-ice-blue/25 bg-[linear-gradient(180deg,rgba(6,18,44,0.72)_0%,rgba(2,5,12,0.92)_100%)] backdrop-blur-xl p-3 sm:p-4 shadow-[0_36px_110px_-30px_rgba(10,108,255,0.45)] flex flex-col gap-3">
          {/* Scanner Telemetry Bar + Preset Jump Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1">
            <div className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.16em] text-ice-blue uppercase min-h-[16px]">
              {scanLabel && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-blue shadow-[0_0_10px_rgba(0,184,255,1)]" />
                  <span>{scanLabel}</span>
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-full border border-rule bg-void/80">
              {[
                { label: 'Blueprint', v: 88 },
                { label: '50 / 50', v: 50 },
                { label: 'Digital Twin', v: 12 },
              ].map((preset) => {
                const active = Math.abs(scanPct - preset.v) <= 8;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setScanPct(preset.v)}
                    className={`px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-all ${
                      active
                        ? 'bg-electric-blue text-ice-white shadow-[0_0_16px_rgba(10,108,255,0.65)]'
                        : 'text-muted-text hover:text-ice-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <DigitalTwinWipe value={scanPct} onChange={setScanPct} />
        </div>

        {/* ─── Asymmetric 12-Column Solution Architecture Bento ─── */}
        <div
          ref={cardsRef}
          onScroll={(event) => {
            const cards = event.currentTarget;
            const first = cards.firstElementChild as HTMLElement | null;
            if (first) setActiveCard(Math.max(0, Math.min(5, Math.round(cards.scrollLeft / (first.offsetWidth + 16)))));
          }}
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-12 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {/* S-01: Feature Plate (7 cols) — NFT-Backed Proof of Ownership */}
          <BentoShell stackIndex={0} className="w-[88vw] min-w-[88vw] snap-center min-h-[340px] lg:w-auto lg:min-w-0 lg:col-span-7 transition-shadow" featured>
            <img
              src="/assets/vest-proof-strata.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 saturate-[0.9] mix-blend-lighten"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(4,12,30,0.88)_0%,rgba(6,22,58,0.58)_55%,rgba(2,5,12,0.92)_100%)]" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-ice-blue/75 uppercase">
                Core Architecture
              </span>
            </div>

            {/* Interactive 3-Stage Cryptographic Lock Diagram */}
            <div className="relative z-10 my-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {[
                { label: '01 · Physical Deed', sub: 'Legal Record' },
                { label: '02 · Hash Anchor', sub: 'Attestation' },
                { label: '03 · Property NFT', sub: 'On-Chain Twin' },
              ].map((step, i) => (
                <React.Fragment key={step.label}>
                  <div className="flex-1 rounded-2xl border border-ice-blue/25 bg-void/70 backdrop-blur-md px-4 py-3.5">
                    <span className="block font-mono text-[9px] tracking-[0.14em] text-neon-blue uppercase">
                      {step.label}
                    </span>
                    <span className="block font-display font-bold text-sm text-ice-white mt-0.5">
                      {step.sub}
                    </span>
                  </div>
                  {i < 2 && (
                    <div
                      aria-hidden="true"
                      className="hidden sm:block w-6 h-[2px] bg-gradient-to-r from-neon-blue to-electric-blue shadow-[0_0_12px_rgba(0,184,255,0.9)] shrink-0"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="relative z-10">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white leading-tight">
                {s1.title}
              </h3>
              <p className="text-sm sm:text-base text-ice-white/75 mt-2.5 max-w-xl leading-relaxed">
                {s1.detail}
              </p>
            </div>
          </BentoShell>

          {/* S-02: Stacked Gallery Preview (5 cols) — Decentralized Property Marketplace */}
          <BentoShell stackIndex={1} className="w-[88vw] min-w-[88vw] snap-center min-h-[340px] lg:w-auto lg:min-w-0 lg:col-span-5">
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                Concept UI
              </span>
            </div>

            {/* Overlapping Mini Architectural Concept Frames */}
            <div className="relative z-10 h-36 my-5 flex items-center justify-center">
              {[
                {
                  src: '/assets/water-sanctuary.jpg',
                  className: '-translate-x-16 rotate-[-8deg] scale-90 opacity-60',
                },
                {
                  src: '/assets/sky-tower.jpg',
                  className: 'translate-x-16 rotate-[8deg] scale-90 opacity-60',
                },
                {
                  src: '/assets/cliffside-pavilion.jpg',
                  className:
                    'z-10 scale-100 border-neon-blue/65 shadow-[0_18px_45px_rgba(0,0,0,0.85)] group-hover:scale-105',
                },
              ].map((img, i) => (
                <div
                  key={img.src}
                  className={`absolute w-36 sm:w-44 h-28 rounded-2xl overflow-hidden border border-rule transition-transform duration-500 ${img.className}`}
                >
                  <img
                    src={img.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-full h-full object-cover saturate-[0.75] brightness-[0.85]"
                  />
                  {i === 2 && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-void/80 border border-rule font-mono text-[8px] tracking-[0.14em] text-neon-blue uppercase">
                      No Live Listings
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="relative z-10">
              <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white leading-tight">
                {s2.title}
              </h3>
              <p className="text-sm text-muted-text mt-2 leading-relaxed">{s2.detail}</p>
            </div>
          </BentoShell>

          {/* S-03: Token Core Ring (4 cols) — $VEST Utility Token */}
          <BentoShell stackIndex={2} className="w-[88vw] min-w-[88vw] snap-center min-h-[310px] lg:w-auto lg:min-w-0 lg:col-span-4">
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.14em] text-neon-blue uppercase">
                {s3.tag}
              </span>
            </div>

            {/* Precision Orbital Token Ring */}
            <div className="relative z-10 my-5 flex items-center justify-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(142,216,255,0.2)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="41"
                    fill="rgba(10,108,255,0.12)"
                    stroke="#00B8FF"
                    strokeWidth="1.5"
                    strokeDasharray="180 80"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display font-bold text-xl text-ice-white leading-none">
                    $VEST
                  </span>
                  <span className="font-mono text-[8.5px] tracking-[0.14em] text-neon-blue mt-1 uppercase">
                    1B Supply
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {['Access', 'Governance', 'Incentives'].map((chip) => (
                  <span
                    key={chip}
                    className="px-2.5 py-0.5 rounded-full border border-rule bg-void/60 font-mono text-[8.5px] tracking-[0.12em] text-ice-blue/80 uppercase"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <h3 className="font-display font-bold text-xl text-ice-white leading-tight">
                {s3.title}
              </h3>
              <p className="text-sm text-muted-text mt-2 leading-relaxed">{s3.detail}</p>
            </div>
          </BentoShell>

          {/* S-04: Stability Horizon (4 cols) — $VEST Stable Unit */}
          <BentoShell stackIndex={3} className="w-[88vw] min-w-[88vw] snap-center min-h-[310px] lg:w-auto lg:min-w-0 lg:col-span-4">
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                Proposed Unit
              </span>
            </div>

            {/* Conceptual Volatility Buffer Waveform SVG */}
            <div className="relative z-10 my-6 rounded-2xl border border-rule bg-void/65 p-4">
              <svg viewBox="0 0 240 72" className="w-full h-16 overflow-visible" aria-hidden="true">
                <line x1="0" y1="36" x2="240" y2="36" stroke="rgba(142,216,255,0.14)" strokeWidth="1" />
                {/* Volatile baseline */}
                <path
                  d="M0 42 C24 8, 46 64, 72 24 C98 -2, 122 68, 150 28 C178 4, 206 60, 240 22"
                  fill="none"
                  stroke="rgba(126,143,168,0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                {/* Stabilized settlement rail */}
                <path
                  d="M0 37 Q60 33, 120 36 T240 36"
                  fill="none"
                  stroke="#00B8FF"
                  strokeWidth="2.4"
                />
                <circle cx="120" cy="36" r="4" fill="#F4F7FF" stroke="#00B8FF" strokeWidth="2" />
              </svg>
              <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.14em] text-muted-text uppercase mt-1">
                <span>Volatile Rail</span>
                <span className="text-neon-blue">Settlement Rail</span>
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-display font-bold text-xl text-ice-white leading-tight">
                {s4.title}
              </h3>
              <p className="text-sm text-muted-text mt-2 leading-relaxed">{s4.detail}</p>
            </div>
          </BentoShell>

          {/* S-05: Metallic Card & Wallet Mockup (4 cols) — VEST Wallet & Card */}
          <BentoShell stackIndex={4} className="w-[88vw] min-w-[88vw] snap-center min-h-[310px] lg:w-auto lg:min-w-0 lg:col-span-4">
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                Planned · 2027
              </span>
            </div>

            {/* Tilted Obsidian Metallic Card over Wallet Slot */}
            <div className="relative z-10 my-5 h-28 flex items-center justify-center">
              <div className="absolute left-3 right-3 bottom-1 rounded-2xl border border-rule bg-void/80 px-3.5 py-2.5 flex items-center justify-between font-mono text-[9px]">
                <span className="text-muted-text uppercase">Wallet Slot</span>
                <span className="text-ice-blue">— . — $VEST</span>
              </div>
              <div className="relative -translate-y-4 w-44 aspect-[1.6/1] rounded-2xl border border-ice-white/40 bg-[linear-gradient(145deg,#092458_0%,#030816_58%,#0C347A_100%)] p-3 flex flex-col justify-between shadow-[0_20px_48px_rgba(0,0,0,0.85)] rotate-[-5deg] transition-transform duration-500 group-hover:rotate-0 group-hover:-translate-y-6">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-[11px] tracking-[0.18em] text-ice-white">
                    VEST
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[8px] text-neon-blue tracking-[0.14em] uppercase">
                  <span>•••• 2027</span>
                  <span>Card</span>
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-display font-bold text-xl text-ice-white leading-tight">
                {s5.title}
              </h3>
              <p className="text-sm text-muted-text mt-2 leading-relaxed">{s5.detail}</p>
            </div>
          </BentoShell>

          {/* S-06: Wide Alignment Bridge (12 cols) — Real-World Partnerships */}
          <BentoShell stackIndex={5} className="w-[88vw] min-w-[88vw] snap-center lg:w-auto lg:min-w-0 lg:col-span-12">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-lg">
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white leading-tight">
                  {s6.title}
                </h3>
                <p className="text-sm sm:text-base text-muted-text mt-2.5 leading-relaxed">
                  {s6.detail}
                </p>
              </div>

              {/* Animated Alliance Node Bridge */}
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:max-w-xl">
                {['Architectural Partners', 'Institutional Rails', 'Financial Alliances'].map(
                  (node, i) => (
                    <React.Fragment key={node}>
                      <div className="flex-1 rounded-2xl border border-ice-blue/25 bg-void/65 backdrop-blur-md px-4 py-3.5 text-center">
                        <span className="block font-mono text-[8.5px] tracking-[0.14em] text-neon-blue uppercase">
                          Node 0{i + 1}
                        </span>
                        <span className="block font-display font-bold text-xs sm:text-sm text-ice-white mt-0.5">
                          {node}
                        </span>
                      </div>
                      {i < 2 && (
                        <div className="hidden sm:block w-8 shrink-0">
                          <svg viewBox="0 0 32 8" className="w-full h-2" aria-hidden="true">
                            <line
                              x1="0"
                              y1="4"
                              x2="32"
                              y2="4"
                              stroke="#00B8FF"
                              strokeWidth="1.5"
                              strokeDasharray="4 4"
                              className="animate-dash-run"
                            />
                          </svg>
                        </div>
                      )}
                    </React.Fragment>
                  )
                )}
              </div>

              <a
                href="#chamber"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-void uppercase shadow-[0_0_28px_rgba(10,108,255,0.45)] hover:brightness-110 transition-all"
              >
                <span>Proof Chamber</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </BentoShell>
        </div>
        <div className="-mt-2 flex items-center justify-between gap-4 lg:hidden">
          <span className="font-mono text-[10px] tracking-[0.14em] text-ice-blue uppercase">
            Swipe cards <span className="text-neon-blue">{String(activeCard + 1).padStart(2, '0')} / 06</span>
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={() => moveCard(-1)} disabled={activeCard === 0} aria-label="Previous solution card" className="h-10 w-10 inline-flex items-center justify-center rounded-full border border-rule bg-void/70 text-ice-white disabled:opacity-35">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => moveCard(1)} disabled={activeCard === 5} aria-label="Next solution card" className="h-10 w-10 inline-flex items-center justify-center rounded-full border border-rule bg-void/70 text-ice-white disabled:opacity-35">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
