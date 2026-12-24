import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  EyeOff,
  FileWarning,
  GlobeLock,
  Unlink,
  Users,
} from 'lucide-react';
import { PROBLEM_POINTS } from '../../data/vestData';
import { IndexStamp } from '../ui/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface SlabSpec {
  icon: typeof FileWarning;
  tag: string;
  shortTitle: string;
  label: string;
  axis: string;
  image?: string;
  frag: { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  aligned: { x: number; y: number; z: number; rx: number; ry: number; rz: number };
}

const SLAB_SPECS: SlabSpec[] = [
  {
    icon: FileWarning,
    tag: 'ACQUISITION',
    shortTitle: 'Paper Deeds',
    label: 'REGISTRY LAYER',
    axis: 'MANUAL FILINGS',
    image: '/assets/blueprint-structure.jpg',
    frag: { x: -138, y: -96, z: -80, rx: 14, ry: -18, rz: -6 },
    aligned: { x: 0, y: -102, z: -96, rx: 0, ry: 0, rz: 0 },
  },
  {
    icon: Users,
    tag: 'FRICTION',
    shortTitle: 'Middlemen',
    label: 'INTERMEDIARY RELAY',
    axis: 'MULTI-HOP PATH',
    frag: { x: 128, y: -46, z: -26, rx: -10, ry: 18, rz: 5 },
    aligned: { x: 0, y: -51, z: -48, rx: 0, ry: 0, rz: 0 },
  },
  {
    icon: EyeOff,
    tag: 'OPACITY',
    shortTitle: 'Opaque Title',
    label: 'PROVENANCE VEIL',
    axis: 'SILOED RECORDS',
    image: '/assets/cliffside-pavilion.jpg',
    frag: { x: -102, y: 12, z: 26, rx: 11, ry: 14, rz: -4 },
    aligned: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
  },
  {
    icon: GlobeLock,
    tag: 'EXCLUSION',
    shortTitle: 'Global Barriers',
    label: 'ACCESS PERIMETER',
    axis: 'BORDER LOCK',
    frag: { x: 116, y: 72, z: 72, rx: -13, ry: -16, rz: 7 },
    aligned: { x: 0, y: 51, z: 48, rx: 0, ry: 0, rz: 0 },
  },
  {
    icon: Unlink,
    tag: 'ISOLATION',
    shortTitle: 'Siloed Rails',
    label: 'SETTLEMENT RAILS',
    axis: 'OFF-CHAIN GAP',
    image: '/assets/digital-twin.jpg',
    frag: { x: -52, y: 122, z: 118, rx: 15, ry: -12, rz: -5 },
    aligned: { x: 0, y: 102, z: 96, rx: 0, ry: 0, rz: 0 },
  },
];

/* High-craft bespoke interior artwork for each architectural glass slab */
const SlabInterior: React.FC<{ idx: number; isAligned: boolean; isActive: boolean }> = ({
  idx,
  isAligned,
  isActive,
}) => {
  const spec = SLAB_SPECS[idx];

  /* P-01: Fanned Paper Deed Stack -> Single Indexed Digital Record */
  if (idx === 0) {
    const sheets = [
      { tag: 'DEED', rot: -7, tx: -18, ty: -6 },
      { tag: 'NOTARY', rot: -2, tx: -2, ty: 2 },
      { tag: 'REGISTRY', rot: 4, tx: 16, ty: 10 },
    ];
    return (
      <div className="relative w-full h-full overflow-hidden rounded-[22px] bg-[#040B19]">
        <img
          src={spec.image}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            isAligned
              ? 'saturate-[0.9] brightness-[0.42] contrast-[1.15] scale-105'
              : 'saturate-[0.25] brightness-[0.28] contrast-[1.2] scale-100'
          }`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(10,108,255,0.28)_0%,rgba(2,5,12,0.86)_72%)]" />
        <div className="cadastre-grid absolute inset-0 opacity-20" />

        {/* Fanned translucent document dossier plates */}
        <div className="absolute inset-x-0 top-[24%] bottom-[32%] flex items-center justify-center px-6">
          <div className="relative w-full max-w-[290px] h-full">
            {sheets.map((s, i) => (
              <div
                key={s.tag}
                className={`absolute inset-0 rounded-xl border p-3 flex flex-col justify-between transition-all duration-700 backdrop-blur-md ${
                  isAligned
                    ? 'border-neon-blue/60 bg-[linear-gradient(135deg,rgba(10,108,255,0.24)_0%,rgba(4,12,28,0.82)_100%)] shadow-[0_0_24px_rgba(0,184,255,0.22)]'
                    : 'border-ice-blue/25 bg-[linear-gradient(135deg,rgba(12,26,54,0.85)_0%,rgba(3,8,18,0.92)_100%)] shadow-[0_14px_28px_rgba(0,0,0,0.65)]'
                }`}
                style={{
                  transform: isAligned
                    ? `translate(${(i - 1) * 4}px, ${(i - 1) * 3}px) rotate(0deg)`
                    : `translate(${s.tx}px, ${s.ty}px) rotate(${s.rot}deg)`,
                  zIndex: i + 1,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8px] tracking-[0.16em] text-ice-blue/80 uppercase">
                    {isAligned ? `ON-CHAIN // 0${i + 1}` : `DOC // ${s.tag}`}
                  </span>
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isAligned ? 'border-neon-blue bg-neon-blue/20' : 'border-muted-text/40'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isAligned ? 'bg-neon-blue' : 'bg-muted-text/60'
                      }`}
                    />
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div
                    className={`h-1 rounded-full transition-all duration-700 ${
                      isAligned ? 'bg-neon-blue/80 w-full' : 'bg-ice-white/20 w-4/5'
                    }`}
                  />
                  <div className="h-1 rounded-full bg-ice-white/10 w-3/5" />
                  <div className="h-1 rounded-full bg-ice-white/10 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* P-02: Multi-Hop Intermediary Chain -> Direct L1 Settlement Rail */
  if (idx === 1) {
    const hops = isAligned ? ['SELLER', 'VEST L1', 'BUYER'] : ['SELLER', 'BROKER', 'ESCROW', 'AGENT', 'BUYER'];
    return (
      <div className="relative w-full h-full overflow-hidden rounded-[22px] bg-[linear-gradient(150deg,#081938_0%,#030916_58%,#02050B_100%)]">
        <div className="cadastre-grid absolute inset-0 opacity-25" />
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-electric-blue/15 blur-3xl" />

        <div className="absolute inset-x-6 top-[26%] bottom-[32%] flex flex-col justify-center gap-4">
          {/* Header signal label */}
          <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.16em] uppercase">
            <span className={isAligned ? 'text-neon-blue' : 'text-muted-text'}>
              {isAligned ? 'DIRECT PROTOCOL SETTLEMENT' : 'LAYERED GATEKEEPER CHAIN'}
            </span>
            <span className="text-ice-blue/70">
              {isAligned ? 'UNIFIED' : 'DELAYED'}
            </span>
          </div>

          {/* Node Routing Track */}
          <div className="relative flex items-center justify-between gap-1.5">
            {/* Underlying rail line */}
            <div
              className={`absolute left-4 right-4 top-1/2 -translate-y-1/2 h-[2px] transition-all duration-700 ${
                isAligned
                  ? 'bg-gradient-to-r from-electric-blue via-neon-blue to-electric-blue shadow-[0_0_16px_rgba(0,184,255,0.8)]'
                  : 'border-t border-dashed border-muted-text/50 bg-transparent'
              }`}
            />

            {hops.map((hop, i) => {
              const isEdge = i === 0 || i === hops.length - 1;
              const isCore = isAligned && i === 1;
              return (
                <div
                  key={hop}
                  className={`relative z-10 flex flex-col items-center gap-1.5 transition-all duration-500 ${
                    !isAligned && !isEdge ? (i % 2 === 1 ? '-translate-y-2.5' : 'translate-y-2.5') : 'translate-y-0'
                  }`}
                >
                  <div
                    className={`rounded-xl border px-2 py-2 sm:px-2.5 font-mono text-[8px] tracking-[0.1em] uppercase backdrop-blur-md transition-all duration-500 ${
                      isCore
                        ? 'bg-electric-blue border-ice-white/80 text-ice-white shadow-[0_0_24px_rgba(0,184,255,0.75)] px-3.5'
                        : isEdge
                        ? 'bg-void/90 border-ice-blue/50 text-ice-white'
                        : 'bg-obsidian/90 border-muted-text/40 text-muted-text'
                    }`}
                  >
                    {hop}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subtle friction meter bars */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {[0, 1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className={`h-1 rounded-full transition-all duration-700 ${
                  isAligned
                    ? 'bg-neon-blue/80'
                    : seg === 2
                    ? 'bg-ice-white/25'
                    : 'bg-ice-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* P-03: Frosted Redacted Title Glass Veil -> Clear Architectural Provenance */
  if (idx === 2) {
    const rows = [
      { key: 'TITLE HISTORY', val: isAligned ? 'TRACEABLE' : 'REDACTED' },
      { key: 'PRICING BASIS', val: isAligned ? 'TRANSPARENT' : 'FRAGMENTED' },
      { key: 'RECORD AUDIT', val: isAligned ? 'VERIFIABLE' : 'SILOED' },
    ];
    return (
      <div className="relative w-full h-full overflow-hidden rounded-[22px] bg-[#030712]">
        <img
          src={spec.image}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            isAligned
              ? 'saturate-[0.95] brightness-[0.6] contrast-[1.12] blur-0 scale-105'
              : 'saturate-[0.15] brightness-[0.3] contrast-[1.15] blur-[4px]'
          }`}
        />
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: isAligned
              ? 'linear-gradient(155deg, rgba(4,12,28,0.52) 0%, rgba(10,108,255,0.22) 100%)'
              : 'linear-gradient(155deg, rgba(2,5,12,0.88) 0%, rgba(4,10,24,0.78) 100%)',
          }}
        />

        {/* Redacted Provenance Dossier Rows */}
        <div className="absolute inset-x-6 top-[25%] bottom-[32%] flex flex-col justify-center gap-2">
          {rows.map((r) => (
            <div
              key={r.key}
              className="relative overflow-hidden rounded-xl border border-rule bg-void/65 backdrop-blur-md px-3.5 py-2 flex items-center justify-between"
            >
              <span className="font-mono text-[8.5px] tracking-[0.15em] text-ice-blue/75 uppercase">
                {r.key}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full font-mono text-[8px] tracking-[0.14em] uppercase transition-all duration-500 ${
                  isAligned
                    ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/50'
                    : 'bg-ice-white/10 text-muted-text border border-rule blur-[0.4px]'
                }`}
              >
                {r.val}
              </span>
            </div>
          ))}
        </div>

        {/* Lidar horizontal scan beam */}
        <div
          className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] transition-opacity duration-500 pointer-events-none ${
            isActive || isAligned ? 'opacity-100' : 'opacity-30'
          }`}
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #00B8FF 32%, #F4F7FF 50%, #00B8FF 68%, transparent 100%)',
            boxShadow: '0 0 24px rgba(0, 184, 255, 0.95)',
          }}
        />
      </div>
    );
  }

  /* P-04: Precision Orbital Meridian Globe Reticle */
  if (idx === 3) {
    return (
      <div className="relative w-full h-full overflow-hidden rounded-[22px] bg-[radial-gradient(circle_at_50%_46%,#0D2B63_0%,#050E22_52%,#02050C_100%)]">
        <div className="cadastre-grid absolute inset-0 opacity-20" />

        <div className="absolute inset-0 flex items-center justify-center pb-4">
          <svg
            viewBox="0 0 240 160"
            className="w-[82%] h-auto overflow-visible"
            aria-hidden="true"
          >
            {/* Outer lock/open perimeter ring */}
            <circle
              cx="120"
              cy="80"
              r="58"
              fill="none"
              stroke={isAligned ? '#00B8FF' : 'rgba(126,143,168,0.4)'}
              strokeWidth={isAligned ? 1.5 : 1}
              strokeDasharray={isAligned ? 'none' : '8 7'}
            />
            {/* Latitude / Longitude Wireframe Ellipses */}
            <ellipse
              cx="120"
              cy="80"
              rx="28"
              ry="58"
              fill="none"
              stroke={isAligned ? 'rgba(142,216,255,0.45)' : 'rgba(142,216,255,0.16)'}
              strokeWidth="0.9"
            />
            <ellipse
              cx="120"
              cy="80"
              rx="58"
              ry="20"
              fill="none"
              stroke={isAligned ? 'rgba(142,216,255,0.45)' : 'rgba(142,216,255,0.16)'}
              strokeWidth="0.9"
            />
            <line
              x1="44"
              y1="80"
              x2="196"
              y2="80"
              stroke={isAligned ? 'rgba(0,184,255,0.55)' : 'rgba(126,143,168,0.2)'}
              strokeWidth="0.8"
            />
            {/* Global access corridor arcs */}
            {isAligned ? (
              <>
                <path
                  d="M 54 62 Q 120 12 186 62"
                  fill="none"
                  stroke="#00B8FF"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  className="animate-dash-run"
                />
                <path
                  d="M 62 108 Q 120 144 178 108"
                  fill="none"
                  stroke="#8ED8FF"
                  strokeWidth="1.1"
                  strokeDasharray="4 4"
                  className="animate-dash-run"
                />
              </>
            ) : (
              <>
                {/* Restricted barrier brackets */}
                <path d="M 48 44 L 38 44 L 38 116 L 48 116" fill="none" stroke="rgba(142,216,255,0.45)" strokeWidth="1.4" />
                <path d="M 192 44 L 202 44 L 202 116 L 192 116" fill="none" stroke="rgba(142,216,255,0.45)" strokeWidth="1.4" />
              </>
            )}
            {/* Orbital nodes */}
            {[
              [120, 22],
              [62, 80],
              [178, 80],
              [120, 138],
            ].map(([cx, cy], n) => (
              <circle
                key={n}
                cx={cx}
                cy={cy}
                r={isAligned ? 4 : 3}
                fill={isAligned ? '#00B8FF' : '#061126'}
                stroke={isAligned ? '#F4F7FF' : 'rgba(142,216,255,0.5)'}
                strokeWidth="1.2"
              />
            ))}
            {/* Core center mark */}
            <circle
              cx="120"
              cy="80"
              r={isAligned ? 11 : 7}
              fill={isAligned ? 'rgba(10,108,255,0.45)' : 'rgba(2,5,12,0.85)'}
              stroke={isAligned ? '#F4F7FF' : 'rgba(126,143,168,0.55)'}
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>
    );
  }

  /* P-05: Dual-Chassis Off-Chain <-> On-Chain Bridge Coupling */
  return (
    <div className="relative w-full h-full overflow-hidden rounded-[22px] bg-[#030712]">
      <img
        src={spec.image}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
          isAligned
            ? 'saturate-[1] brightness-[0.46] contrast-[1.15] scale-105'
            : 'saturate-[0.2] brightness-[0.24] contrast-[1.2]'
        }`}
      />
      <div className="absolute inset-0 bg-[linear-gradient(125deg,rgba(2,5,12,0.9)_0%,rgba(8,30,74,0.58)_100%)]" />

      <div className="absolute inset-x-5 top-[27%] bottom-[32%] flex items-center justify-center">
        <div className="relative w-full max-w-[340px] flex items-center justify-center gap-0">
          {/* Left Chassis: Legacy Off-Chain */}
          <div
            className={`flex-1 rounded-xl border p-3 backdrop-blur-md transition-all duration-700 ${
              isAligned
                ? 'border-neon-blue/65 bg-electric-blue/15 translate-x-0'
                : 'border-rule bg-void/80 -translate-x-3 -rotate-2'
            }`}
          >
            <span className="block font-mono text-[8px] tracking-[0.14em] text-muted-text uppercase">
              LEGACY
            </span>
            <span className="block font-display font-bold text-xs text-ice-white mt-0.5">
              Property Rail
            </span>
            <div className="mt-2 h-1 w-full rounded-full bg-ice-white/15 overflow-hidden">
              <div className={`h-full rounded-full ${isAligned ? 'bg-neon-blue w-full' : 'bg-ice-white/40 w-2/3'}`} />
            </div>
          </div>

          {/* Coupling Bridge Socket */}
          <div className="relative z-10 flex items-center justify-center w-10 shrink-0">
            <div
              className={`h-[2px] w-full transition-all duration-700 ${
                isAligned
                  ? 'bg-neon-blue shadow-[0_0_16px_rgba(0,184,255,1)]'
                  : 'bg-transparent border-t border-dashed border-muted-text/50'
              }`}
            />
            <span
              className={`absolute w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-500 ${
                isAligned
                  ? 'bg-electric-blue border-ice-white shadow-[0_0_18px_rgba(0,184,255,0.95)] scale-105'
                  : 'bg-void border-muted-text/50 scale-90'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isAligned ? 'bg-ice-white' : 'bg-muted-text/70'
                }`}
              />
            </span>
          </div>

          {/* Right Chassis: On-Chain Infrastructure */}
          <div
            className={`flex-1 rounded-xl border p-3 backdrop-blur-md transition-all duration-700 ${
              isAligned
                ? 'border-neon-blue/65 bg-electric-blue/15 translate-x-0'
                : 'border-rule bg-void/80 translate-x-3 rotate-2'
            }`}
          >
            <span className="block font-mono text-[8px] tracking-[0.14em] text-ice-blue/80 uppercase">
              DIGITAL
            </span>
            <span className="block font-display font-bold text-xs text-ice-white mt-0.5">
              Chain Ledger
            </span>
            <div className="mt-2 h-1 w-full rounded-full bg-ice-white/15 overflow-hidden">
              <div className={`h-full rounded-full ${isAligned ? 'bg-neon-blue w-full' : 'bg-ice-blue/45 w-1/2'}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProblemAutopsyStage: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroSplitLeftRef = useRef<HTMLSpanElement>(null);
  const heroSplitRightRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'fractured' | 'aligned'>('fractured');
  const [isDesktop, setIsDesktop] = useState(false);

  const isAligned = viewMode === 'aligned';
  const activePoint = PROBLEM_POINTS[activeIdx];
  const activeSpec = SLAB_SPECS[activeIdx];
  const ActiveIcon = activeSpec.icon;

  // Smooth spring-damped 3D mouse orbit resting at a dramatic isometric angle
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });
  const orbitRotateY = useTransform(smoothX, [-0.5, 0.5], [-24, 4]);
  const orbitRotateX = useTransform(smoothY, [-0.5, 0.5], [22, 2]);
  const glowX = useTransform(smoothX, [-0.5, 0.5], ['22%', '78%']);
  const glowY = useTransform(smoothY, [-0.5, 0.5], ['18%', '82%']);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Scroll-choreographed progression through P-01 -> P-05 on desktop
  useEffect(() => {
    if (reducedMotion || !scrollContainerRef.current) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const container = scrollContainerRef.current!;

      const st = ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${p * 100}%`;
          }
          const idx = Math.min(
            PROBLEM_POINTS.length - 1,
            Math.floor(p * PROBLEM_POINTS.length)
          );
          setActiveIdx((prev) => (prev === idx ? prev : idx));
        },
      });

      if (heroSplitLeftRef.current && heroSplitRightRef.current) {
        gsap.fromTo(
          heroSplitLeftRef.current,
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSplitLeftRef.current,
              start: 'top 95%',
              end: 'bottom 20%',
              scrub: true,
            },
          }
        );
        gsap.fromTo(
          heroSplitRightRef.current,
          { xPercent: 5 },
          {
            xPercent: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSplitRightRef.current,
              start: 'top 95%',
              end: 'bottom 20%',
              scrub: true,
            },
          }
        );
      }

      return () => st.kill();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const jumpToFault = (idx: number) => {
    const clamped = (idx + PROBLEM_POINTS.length) % PROBLEM_POINTS.length;
    setActiveIdx(clamped);

    if (isDesktop && !reducedMotion && scrollContainerRef.current) {
      const rect = scrollContainerRef.current.getBoundingClientRect();
      const topAbs = window.scrollY + rect.top;
      const scrollable = Math.max(0, rect.height - window.innerHeight);
      const frac = (clamped + 0.35) / PROBLEM_POINTS.length;
      window.scrollTo({
        top: topAbs + scrollable * frac,
        behavior: 'smooth',
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - r.left) / r.width - 0.5);
    mouseY.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Ambient Deep Sapphire Volumetric Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-[8%] w-[720px] h-[640px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.20)_0%,rgba(6,24,62,0.08)_48%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] right-[4%] w-[640px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />
      <div className="cadastre-grid absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true" />

      {/* ─── PART A: Monumental Unboxed Editorial Opening ─── */}
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12 pt-24 lg:pt-36 pb-12 lg:pb-20">
        <IndexStamp
          label="Diagnosis · Legacy Real Estate"
        />

        <div className="relative mt-6 lg:mt-10 select-none">
          <h2 className="font-display font-bold uppercase text-[clamp(2.5rem,5.4vw,4.8rem)] leading-[0.93] tracking-[-0.03em] text-ice-white">
            <span ref={heroSplitLeftRef} className="block will-change-transform">
              LEGACY
            </span>
            <span
              ref={heroSplitRightRef}
              className="block text-stroke-blue will-change-transform lg:pl-[8vw]"
            >
              REAL ESTATE
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-ice-blue to-electric-blue">
              IS FRACTURED.
            </span>
          </h2>
        </div>

        <div className="mt-8 lg:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-rule pt-6">
          <p className="text-base sm:text-lg text-muted-text max-w-xl leading-relaxed">
            Conventional property operates across disconnected registries, manual deeds, and
            opaque middlemen. Scroll through the exploded structural autopsy below to inspect
            all five documented bottlenecks.
          </p>
        </div>
      </div>

      {/* ─── PART B: Sticky Full-Bleed 3D Exploded Strata Theater ─── */}
      <div ref={scrollContainerRef} className="relative z-10 w-full lg:h-[300vh]">
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative w-full lg:sticky lg:top-0 lg:h-[100svh] flex flex-col justify-between px-5 sm:px-8 lg:px-12 py-12 lg:pt-20 lg:pb-24 overflow-hidden"
        >
          {/* Dynamic mouse-linked sapphire bloom */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full blur-3xl opacity-70"
            style={{
              left: glowX,
              top: glowY,
              background: isAligned
                ? 'radial-gradient(circle, rgba(0,184,255,0.24) 0%, rgba(10,108,255,0.08) 42%, transparent 70%)'
                : 'radial-gradient(circle, rgba(10,108,255,0.18) 0%, rgba(6,17,38,0.06) 44%, transparent 70%)',
            }}
          />

          {/* Colossal ghost numeral sweeping behind the stage */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-2vw] top-1/2 -translate-y-1/2 font-mono font-medium tabular-nums text-[clamp(12rem,28vw,26rem)] leading-none tracking-[-0.05em] select-none transition-colors duration-700"
            style={{
              color: 'transparent',
              WebkitTextStroke: isAligned
                ? '1px rgba(0, 184, 255, 0.22)'
                : '1px rgba(142, 216, 255, 0.10)',
            }}
          >
            0{activeIdx + 1}
          </div>

          {/* Top Bar: Fault Stamp + Fractured / Aligned Morph Switch */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] uppercase">
              {isAligned && (
                <>
                  <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_14px_rgba(0,184,255,1)]" />
                  <span className="text-ice-blue">PREVIEW · ALIGNED STACK</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div
                role="tablist"
                aria-label="Toggle fractured legacy stack or aligned preview"
                className="inline-flex p-1 rounded-full border border-rule-strong bg-void/80 backdrop-blur-md gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isAligned}
                  onClick={() => setViewMode('fractured')}
                  className={`relative px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                    !isAligned ? 'text-void font-semibold' : 'text-ice-blue/80 hover:text-ice-white'
                  }`}
                >
                  {!isAligned && (
                    <motion.span
                      layoutId="autopsy-mode-pill"
                      className="absolute inset-0 rounded-full bg-ice-white"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <span className="relative z-10">Fractured</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isAligned}
                  onClick={() => setViewMode('aligned')}
                  className={`relative px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                    isAligned ? 'text-void font-semibold' : 'text-ice-blue/80 hover:text-ice-white'
                  }`}
                >
                  {isAligned && (
                    <motion.span
                      layoutId="autopsy-mode-pill"
                      className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.65)]"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <span className="relative z-10">Aligned</span>
                </button>
              </div>

              <div className="hidden sm:flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => jumpToFault(activeIdx - 1)}
                  aria-label="Previous fault"
                  className="w-9 h-9 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToFault(activeIdx + 1)}
                  aria-label="Next fault"
                  className="w-9 h-9 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* CENTER: Unboxed Asymmetric 3D Stage + Monumental Active Editorial Readout */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-6 my-6 lg:my-0">
            {/* LEFT (7 cols): High-Craft 3D Exploded 5-Slab Glass Monolith */}
            <div className="lg:col-span-7 relative h-[360px] sm:h-[440px] lg:h-[clamp(350px,54vh,520px)] flex items-center justify-center perspective-1800">
              {/* Twin vertical neon alignment beams when snapped together */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[320px] sm:w-[440px] flex justify-between transition-opacity duration-700 ${
                  isAligned ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-neon-blue to-transparent shadow-[0_0_16px_rgba(0,184,255,0.9)]" />
                <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-electric-blue to-transparent shadow-[0_0_16px_rgba(10,108,255,0.9)]" />
              </div>

              <motion.div
                style={{
                  rotateX: reducedMotion ? 16 : orbitRotateX,
                  rotateY: reducedMotion ? -14 : orbitRotateY,
                  transformStyle: 'preserve-3d',
                }}
                className="relative w-[300px] sm:w-[400px] lg:w-[470px] h-[205px] sm:h-[250px] lg:h-[290px]"
              >
                {PROBLEM_POINTS.map((p, idx) => {
                  const spec = SLAB_SPECS[idx];
                  const Icon = spec.icon;
                  const isActive = idx === activeIdx;
                  const target = isAligned ? spec.aligned : spec.frag;
                  const scaleFactor = isDesktop ? 1 : 0.52;

                  const tx = isActive && !isAligned ? target.x * 0.14 : target.x * scaleFactor;
                  const ty = isActive && !isAligned ? 0 : target.y * scaleFactor;
                  const tz = isActive ? (isAligned ? target.z + 56 : 145) : target.z * scaleFactor;
                  const rx = isActive ? (isAligned ? 0 : 4) : target.rx;
                  const ry = isActive ? (isAligned ? 0 : -4) : target.ry;
                  const rz = isActive ? 0 : target.rz;

                  return (
                    <motion.button
                      key={p.code}
                      type="button"
                      onClick={() => jumpToFault(idx)}
                      aria-label={`Inspect ${p.code}: ${p.title}`}
                      initial={false}
                      animate={{
                        x: tx,
                        y: ty,
                        z: tz,
                        rotateX: rx,
                        rotateY: ry,
                        rotateZ: rz,
                        opacity: isActive ? 1 : isAligned ? 0.78 : 0.52,
                        scale: isActive ? 1.04 : isAligned ? 0.96 : 0.9,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 110,
                        damping: 20,
                        mass: 0.9,
                      }}
                      style={{
                        zIndex: isActive ? 40 : 10 + idx,
                      }}
                      className={`group absolute inset-0 w-full h-full rounded-[26px] p-[1px] text-left transition-[box-shadow] duration-500 focus:outline-none cursor-pointer ${
                        isActive
                          ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.45)_38%,rgba(10,108,255,0.2)_70%,rgba(244,247,255,0.45)_100%)] shadow-[0_34px_95px_-16px_rgba(10,108,255,0.78)]'
                          : isAligned
                          ? 'bg-[linear-gradient(135deg,rgba(0,184,255,0.45)_0%,rgba(10,108,255,0.18)_100%)] shadow-[0_18px_42px_-18px_rgba(0,0,0,0.85)]'
                          : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.24)_0%,rgba(142,216,255,0.06)_60%,rgba(10,108,255,0.16)_100%)] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)]'
                      }`}
                    >
                      {/* Inner Hardware Glass Body */}
                      <div className="relative w-full h-full rounded-[25px] overflow-hidden bg-obsidian">
                        <SlabInterior idx={idx} isAligned={isAligned} isActive={isActive} />

                        {/* Diagonal specular glass sheen on active card */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(244,247,255,0.14)_0%,transparent_28%,transparent_72%,rgba(0,184,255,0.10)_100%)] transition-opacity duration-500 ${
                            isActive ? 'opacity-100' : 'opacity-40'
                          }`}
                        />

                        {/* Recessed subtle inner hairline frame */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-[7px] rounded-[19px] border transition-colors duration-500 ${
                            isActive ? 'border-ice-white/20' : 'border-ice-white/10'
                          }`}
                        />

                        {/* Card Chrome Overlay: Top Identity Bar + Bottom Recessed Frosted Dock */}
                        <div className="pointer-events-none absolute inset-0 p-4 sm:p-5 flex flex-col justify-between">
                          {/* Top Strip */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 rounded-xl bg-void/80 backdrop-blur-md border border-ice-white/15 pl-1.5 pr-3 py-1">
                              <span
                                className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                                  isActive
                                    ? 'bg-electric-blue text-ice-white shadow-[0_0_14px_rgba(0,184,255,0.65)]'
                                    : 'bg-midnight-blue/80 text-ice-blue'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </span>
                              <span className="font-mono text-[10px] tracking-[0.14em] text-ice-white font-medium">
                                {p.code}
                              </span>
                            </span>

                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[8.5px] tracking-[0.16em] uppercase backdrop-blur-md border transition-colors ${
                                isAligned
                                  ? 'bg-electric-blue/25 border-neon-blue/60 text-ice-white'
                                  : 'bg-void/75 border-rule text-muted-text'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isAligned
                                    ? 'bg-neon-blue shadow-[0_0_8px_rgba(0,184,255,1)]'
                                    : isActive
                                    ? 'bg-ice-white/70'
                                    : 'bg-muted-text/60'
                                }`}
                              />
                              {isAligned ? 'LINKED' : 'SILOED'}
                            </span>
                          </div>

                          {/* Bottom Recessed Frosted Dossier Dock */}
                          <div className="rounded-2xl bg-[linear-gradient(135deg,rgba(2,5,12,0.86)_0%,rgba(6,17,38,0.74)_100%)] backdrop-blur-md border border-ice-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <span className="block font-mono text-[8.5px] tracking-[0.16em] text-neon-blue uppercase">
                                {spec.label} · {spec.axis}
                              </span>
                              <span className="block font-display font-bold text-sm sm:text-base text-ice-white truncate mt-0.5">
                                {p.title}
                              </span>
                            </div>
                            <span
                              aria-hidden="true"
                              className={`shrink-0 font-mono font-medium tabular-nums text-xl sm:text-2xl leading-none tracking-[-0.02em] ${
                                isActive ? 'text-neon-blue/80' : 'text-ice-white/20'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>

              <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.18em] text-muted-text/80 uppercase">
                Move cursor to orbit · Click any plate to isolate
              </div>
            </div>

            {/* RIGHT (5 cols): Monumental Unboxed Editorial Readout */}
            <div className="lg:col-span-5 relative z-20 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePoint.code}
                  initial={{ opacity: 0, y: 24, clipPath: 'inset(0 0 18% 0)' }}
                  animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                  exit={{ opacity: 0, y: -16, clipPath: 'inset(12% 0 0 0)' }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-5"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted-text uppercase tabular-nums">
                      <ActiveIcon className="w-3.5 h-3.5 text-neon-blue" />
                      0{activeIdx + 1} / 0{PROBLEM_POINTS.length}
                    </span>
                  </div>

                  <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl lg:text-4xl leading-[1.02] tracking-[-0.025em] text-ice-white">
                    {activePoint.title}
                  </h3>

                  <div className="relative h-[2px] w-full max-w-sm bg-rule overflow-hidden rounded-full">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full w-full origin-left bg-gradient-to-r from-neon-blue via-electric-blue to-transparent"
                    />
                  </div>

                  <p className="text-base sm:text-lg text-ice-white/80 leading-relaxed max-w-lg">
                    {activePoint.detail}
                  </p>

                  <p className="font-mono text-[10px] tracking-[0.14em] text-ice-blue/75 uppercase pt-1">
                    {isAligned
                      ? 'PREVIEW: VEST connects this layer through unified on-chain settlement'
                      : 'LEGACY STATE: Isolated from adjacent ownership & verification rails'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* BOTTOM: Unified Precision Glass Console Dock Rail */}
          <div className="relative z-20 flex flex-col gap-3">
            <div className="rounded-3xl border border-rule bg-[linear-gradient(180deg,rgba(6,17,38,0.72)_0%,rgba(2,5,12,0.88)_100%)] backdrop-blur-xl p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {PROBLEM_POINTS.map((p, idx) => {
                  const spec = SLAB_SPECS[idx];
                  const Icon = spec.icon;
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => jumpToFault(idx)}
                      className={`relative text-left px-3.5 py-2.5 rounded-2xl transition-all duration-300 overflow-hidden flex items-center gap-3 ${
                        active
                          ? 'bg-[linear-gradient(135deg,rgba(10,108,255,0.28)_0%,rgba(6,22,56,0.7)_100%)] shadow-[inset_0_1px_0_rgba(142,216,255,0.4)]'
                          : 'hover:bg-midnight-blue/35'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="autopsy-bottom-beam"
                          className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-neon-blue shadow-[0_0_14px_rgba(0,184,255,0.95)]"
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}

                      <span
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300 ${
                          active
                            ? 'bg-electric-blue border-ice-white/60 text-ice-white shadow-[0_0_16px_rgba(0,184,255,0.55)]'
                            : 'bg-void/60 border-rule text-ice-blue/65'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>

                      <div className="min-w-0">
                        <span
                          className={`block font-mono text-[9px] tracking-[0.16em] ${
                            active ? 'text-neon-blue' : 'text-muted-text'
                          }`}
                        >
                          {p.code}
                        </span>
                        <span
                          className={`block font-display font-bold text-xs sm:text-sm truncate ${
                            active ? 'text-ice-white' : 'text-ice-white/65'
                          }`}
                        >
                          {spec.shortTitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Laser scroll progress hairline */}
            <div className="hidden lg:block w-full h-[2px] rounded-full bg-rule overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-electric-blue via-neon-blue to-ice-white shadow-[0_0_12px_rgba(0,184,255,0.8)]"
                style={{ width: `${((activeIdx + 1) / PROBLEM_POINTS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
