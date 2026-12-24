import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Cpu,
  Landmark,
  Layers,
  ScanLine,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { PROTOCOL_LAYERS } from '../../data/vestData';
import { cadastreState } from '../../utils/scrollState';
import { IndexStamp } from '../ui/MotionPrimitives';

// Vertical percentage centers matching each physical stratum in vest-proof-strata.jpg (L05 top -> L01 bottom)
const STRATUM_META = [
  {
    scanY: '26%',
    bandTop: '19%',
    bandH: '13%',
    icon: Smartphone,
    short: 'Interface',
    z3d: 96,
    y3d: -116,
  },
  {
    scanY: '38%',
    bandTop: '32%',
    bandH: '12%',
    icon: Cpu,
    short: 'L1 Ledger',
    z3d: 48,
    y3d: -58,
  },
  {
    scanY: '50%',
    bandTop: '44%',
    bandH: '12%',
    icon: ShieldCheck,
    short: 'Attestation',
    z3d: 0,
    y3d: 0,
  },
  {
    scanY: '62%',
    bandTop: '56%',
    bandH: '12%',
    icon: Box,
    short: 'Digital Twin',
    z3d: -48,
    y3d: 58,
  },
  {
    scanY: '74%',
    bandTop: '68%',
    bandH: '14%',
    icon: Landmark,
    short: 'Real Asset',
    z3d: -96,
    y3d: 116,
  },
];

// Bottom-to-top pathway order for the verification pipeline strip
const PIPELINE_ORDER = [4, 3, 2, 1, 0];

const StratumPlateVisual: React.FC<{ idx: number; active: boolean }> = ({ idx, active }) => {
  // L05: Interface
  if (idx === 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-8 gap-2 pointer-events-none opacity-80">
        {['MARKET', 'WALLET', 'CARD'].map((label) => (
          <div
            key={label}
            className={`px-2.5 py-1 rounded-lg border font-mono text-[8px] tracking-[0.14em] uppercase transition-colors ${
              active
                ? 'border-neon-blue/80 bg-electric-blue/25 text-ice-white'
                : 'border-rule bg-void/60 text-ice-blue/60'
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    );
  }
  // L04: L1 Ledger Blocks
  if (idx === 1) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-8 gap-1.5 pointer-events-none opacity-85">
        {[0, 1, 2, 3].map((b) => (
          <React.Fragment key={b}>
            <span
              className={`w-6 h-6 rounded-md border transition-colors ${
                active
                  ? 'border-neon-blue bg-electric-blue/30 shadow-[0_0_12px_rgba(0,184,255,0.45)]'
                  : 'border-rule bg-void/60'
              }`}
            />
            {b < 3 && (
              <span
                className={`w-2 h-[1px] ${active ? 'bg-neon-blue' : 'bg-rule-strong'}`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }
  // L03: Attestation Seal
  if (idx === 2) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-8 gap-2.5 pointer-events-none opacity-90">
        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-full border font-mono text-[8px] tracking-[0.14em] uppercase ${
            active
              ? 'border-ice-white/70 bg-electric-blue/30 text-ice-white shadow-[0_0_18px_rgba(0,184,255,0.5)]'
              : 'border-rule bg-void/60 text-ice-blue/60'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              active ? 'bg-neon-blue shadow-[0_0_8px_rgba(0,184,255,1)]' : 'bg-muted-text'
            }`}
          />
          DEED ↔ HASH SLOT
        </div>
      </div>
    );
  }
  // L02: Digital Twin Blueprint Grid
  if (idx === 3) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-8 pointer-events-none opacity-75">
        <div className="grid grid-cols-4 gap-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className={`w-3.5 h-2 rounded-[2px] border ${
                active
                  ? i % 3 === 0
                    ? 'border-neon-blue bg-neon-blue/35'
                    : 'border-ice-blue/50 bg-electric-blue/15'
                  : 'border-rule bg-void/50'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }
  // L01: Physical Foundation Bars
  return (
    <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-8 gap-1.5 pointer-events-none opacity-80">
      {[12, 22, 16, 26, 18].map((h, i) => (
        <span
          key={i}
          className={`w-2 rounded-t-sm transition-colors ${
            active ? 'bg-gradient-to-t from-electric-blue to-neon-blue' : 'bg-ice-blue/25'
          }`}
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
};

export const ProofChamberSection: React.FC = () => {
  const [selected, setSelected] = useState(2);
  const [viewMode, setViewMode] = useState<'scan' | 'exploded'>('scan');
  const stageRef = useRef<HTMLDivElement>(null);

  const current = PROTOCOL_LAYERS[selected];
  const currentMeta = STRATUM_META[selected];

  // Smooth mouse-driven 3D orbit for Exploded Vault mode
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 24, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 24, mass: 0.6 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-26, -6]);
  const rotX = useTransform(sy, [-0.5, 0.5], [46, 28]);

  const pickLayer = (idx: number) => {
    const next = (idx + PROTOCOL_LAYERS.length) % PROTOCOL_LAYERS.length;
    setSelected(next);
    cadastreState.activeLayer = next;
  };

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || e.pointerType !== 'mouse') return;
    const r = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    stageRef.current.style.setProperty('--sx', `${nx * 100}%`);
    stageRef.current.style.setProperty('--sy', `${ny * 100}%`);
    mx.set(nx - 0.5);
    my.set(ny - 0.5);
  };

  const handleStageLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      id="chamber"
      className="relative z-20 py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_85%_60%_at_72%_32%,#0A2254_0%,#040B1B_48%,#020408_100%)] border-y border-rule-strong"
    >
      {/* Subtle architectural grid & ambient sapphire depth glow — hides global animated background */}
      <div
        aria-hidden="true"
        className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 62% 45%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 62% 45%, black 20%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] top-[24%] w-[640px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.22)_0%,rgba(6,20,52,0.08)_46%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[4%] bottom-[12%] w-[460px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />

      {/* Top Chapter Stamp */}
      <IndexStamp
        label="Proof of Ownership · Five-Strata Vault"
      />

      {/* ─── Monumental Header + Mode Toggle & Stepper ─── */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-14">
        <div>
          <h2 className="font-display font-bold uppercase text-[36px] sm:text-[52px] lg:text-[58px] leading-[0.93] tracking-[-0.03em] text-ice-white">
            FROM DEED
            <br />
            <span className="text-stroke-blue">TO</span>{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-ice-blue to-electric-blue">
              LEDGER.
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-muted-text max-w-xl leading-relaxed">
            Five precision-coupled verification strata anchor physical property titles to
            immutable blockchain references. Inspect the vault scan or explode all five
            layers in 3D space.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Vault Scan ↔ Exploded 3D Mode Switch */}
          <div
            role="tablist"
            aria-label="Proof of Ownership visualization mode"
            className="inline-flex p-1 rounded-full border border-rule-strong bg-void/80 backdrop-blur-md gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'scan'}
              onClick={() => setViewMode('scan')}
              className={`relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                viewMode === 'scan'
                  ? 'text-void font-semibold'
                  : 'text-ice-blue/80 hover:text-ice-white'
              }`}
            >
              {viewMode === 'scan' && (
                <motion.span
                  layoutId="chamber-mode-pill"
                  className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.65)]"
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <ScanLine className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Vault Scan</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'exploded'}
              onClick={() => setViewMode('exploded')}
              className={`relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                viewMode === 'exploded'
                  ? 'text-void font-semibold'
                  : 'text-ice-blue/80 hover:text-ice-white'
              }`}
            >
              {viewMode === 'exploded' && (
                <motion.span
                  layoutId="chamber-mode-pill"
                  className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.65)]"
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <Layers className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Exploded 3D</span>
            </button>
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tracking-[0.16em] text-ice-blue tabular-nums">
              L{current.layer} / 05
            </span>
            <div className="flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
              <button
                type="button"
                onClick={() => pickLayer(selected + 1)}
                aria-label="Inspect lower stratum"
                className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => pickLayer(selected - 1)}
                aria-label="Inspect higher stratum"
                className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Main Interactive Chamber Grid ─── */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT (5 cols): Precision Stratum Rail with Connected Vertical Spine */}
        <div className="lg:col-span-5 relative -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-col lg:justify-between lg:gap-2.5 lg:overflow-visible lg:px-0 lg:pb-0">
          {/* Continuous vertical attestation spine linking L05 -> L01 */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute left-[35px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-neon-blue/60 via-electric-blue/35 to-rule"
          />

          {PROTOCOL_LAYERS.map((layer, idx) => {
            const meta = STRATUM_META[idx];
            const active = idx === selected;
            return (
              <button
                key={layer.layer}
                type="button"
                onClick={() => pickLayer(idx)}
                onMouseEnter={() => pickLayer(idx)}
                className={`group relative w-[82vw] min-w-[82vw] snap-center text-left rounded-3xl p-[1px] transition-all duration-300 lg:w-full lg:min-w-0 ${
                  active
                    ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.45)_45%,rgba(10,108,255,0.28)_100%)] shadow-[0_22px_60px_-20px_rgba(10,108,255,0.68)]'
                    : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.18)_0%,rgba(142,216,255,0.05)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.38)_0%,rgba(10,108,255,0.22)_100%)]'
                }`}
              >
                <div
                    className={`relative w-full min-h-[98px] lg:min-h-0 rounded-[23px] px-4 sm:px-5 py-4 sm:py-5 backdrop-blur-xl flex items-center justify-between gap-4 overflow-hidden transition-colors duration-300 ${
                    active
                      ? 'bg-[linear-gradient(135deg,rgba(10,48,120,0.88)_0%,rgba(4,12,30,0.92)_100%)]'
                      : 'bg-void/65 group-hover:bg-midnight-blue/65'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="chamber-active-bar"
                      className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-neon-blue shadow-[0_0_16px_rgba(0,184,255,1)]"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-4 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[10px] tracking-[0.16em] ${
                            active ? 'text-neon-blue' : 'text-muted-text'
                          }`}
                        >
                          L{layer.layer}
                        </span>
                        <span className="text-rule-strong">·</span>
                        <span className="font-mono text-[9.5px] tracking-[0.14em] text-ice-blue/75 uppercase truncate">
                          {meta.short}
                        </span>
                      </div>
                      <h3
                        className={`font-display font-bold text-base sm:text-xl uppercase tracking-[-0.015em] truncate mt-0.5 transition-colors ${
                          active ? 'text-ice-white' : 'text-ice-white/80'
                        }`}
                      >
                        {layer.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`relative z-10 shrink-0 px-2.5 py-1 rounded-full font-mono text-[9px] tracking-[0.14em] uppercase border transition-all ${
                      active
                        ? 'bg-neon-blue/20 border-neon-blue/60 text-neon-blue'
                        : 'bg-void/60 border-rule text-muted-text hidden sm:inline-flex'
                    }`}
                  >
                    {active ? 'LOCKED' : 'INSPECT'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT (7 cols): Dual-Mode Vault Stage (Live Scan ↔ Exploded 3D Prism) */}
        <div
          ref={stageRef}
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
          className="lg:col-span-7 relative rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.45)_0%,rgba(0,184,255,0.18)_45%,rgba(10,108,255,0.32)_100%)] shadow-[0_32px_100px_-24px_rgba(0,0,0,0.85)]"
        >
          <div className="relative w-full h-full min-h-[430px] sm:min-h-[480px] rounded-[23px] overflow-hidden bg-void/85 backdrop-blur-xl flex flex-col justify-between">
            {/* Subtle cursor-reactive sapphire spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(500px circle at var(--sx, 50%) var(--sy, 45%), rgba(0,184,255,0.14), transparent 64%)',
              }}
            />

            {/* Top Optical Telemetry Chrome */}
            <div className="relative z-20 flex items-center justify-end px-5 sm:px-6 pt-5 font-mono text-[10px] tracking-[0.18em] text-ice-blue uppercase pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-void/75 border border-rule backdrop-blur-md">
                {viewMode === 'scan' ? 'LIDAR SCAN ACTIVE' : '3D ISOMETRIC STACK'}
              </span>
            </div>

            {/* Viewport Switcher: Vault Scan Image ↔ Exploded 3D Glass Prism Stack */}
            <div className="relative flex-1 w-full">
              <AnimatePresence mode="wait">
                {viewMode === 'scan' ? (
                  <motion.div
                    key="vault-scan"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src="/assets/vest-proof-strata.jpg"
                      alt="Precision titanium and smoked sapphire glass vault containing five luminous land-parcel and optical verification strata"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover mix-blend-lighten scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/15 to-void/50 pointer-events-none" />

                    {/* Direct-on-Image Interactive Stratum Hit Bands */}
                    {PROTOCOL_LAYERS.map((layer, idx) => {
                      const meta = STRATUM_META[idx];
                      const active = idx === selected;
                      return (
                        <button
                          key={layer.layer}
                          type="button"
                          onClick={() => pickLayer(idx)}
                          onMouseEnter={() => pickLayer(idx)}
                          aria-label={`Select Layer ${layer.layer}: ${layer.title}`}
                          className="absolute inset-x-0 group cursor-pointer focus:outline-none z-10"
                          style={{ top: meta.bandTop, height: meta.bandH }}
                        >
                          <span
                            className={`block w-full h-full transition-colors duration-300 ${
                              active
                                ? 'bg-electric-blue/15'
                                : 'hover:bg-ice-blue/5'
                            }`}
                          />
                          <span
                            className={`absolute left-5 sm:left-7 top-1/2 -translate-y-1/2 font-mono text-[9.5px] tracking-[0.16em] uppercase transition-all ${
                              active
                                ? 'text-ice-white opacity-100 translate-x-1'
                                : 'text-ice-blue/50 opacity-70 group-hover:opacity-100'
                            }`}
                          >
                            L{layer.layer}
                          </span>
                        </button>
                      );
                    })}

                    {/* Optical Horizontal Laser Beam & Callout Pill */}
                    <motion.div
                      aria-hidden="true"
                      className="absolute inset-x-0 z-20 pointer-events-none"
                      animate={{ top: currentMeta.scanY }}
                      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="relative h-[2px] w-full bg-gradient-to-r from-transparent via-neon-blue to-transparent shadow-[0_0_26px_rgba(0,184,255,1)]" />
                      <div className="absolute -top-6 inset-x-0 h-12 bg-gradient-to-b from-transparent via-neon-blue/15 to-transparent" />
                      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-void/90 backdrop-blur-md border border-neon-blue shadow-[0_0_24px_rgba(0,184,255,0.45)] flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-neon-blue" />
                        <span className="font-mono text-[10px] tracking-[0.16em] text-ice-white uppercase">
                          L{current.layer} · {currentMeta.short}
                        </span>
                      </div>
                    </motion.div>

                    {/* Subtle Corner Optical Reticles */}
                    <div aria-hidden="true" className="pointer-events-none absolute top-16 left-5 w-5 h-5 border-t border-l border-neon-blue/50 rounded-tl-md" />
                    <div aria-hidden="true" className="pointer-events-none absolute top-16 right-5 w-5 h-5 border-t border-r border-neon-blue/50 rounded-tr-md" />
                    <div aria-hidden="true" className="pointer-events-none absolute bottom-14 left-5 w-5 h-5 border-b border-l border-neon-blue/50 rounded-bl-md" />
                    <div aria-hidden="true" className="pointer-events-none absolute bottom-14 right-5 w-5 h-5 border-b border-r border-neon-blue/50 rounded-br-md" />

                    {/* Ghost Stratum Numeral */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 left-6 font-mono font-medium tabular-nums text-6xl sm:text-8xl leading-none text-stroke-blue select-none opacity-80"
                    >
                      {current.layer}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="vault-exploded"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex items-center justify-center perspective-1800 overflow-hidden"
                  >
                    <div className="cadastre-grid absolute inset-0 opacity-25 pointer-events-none" aria-hidden="true" />

                    {/* Twin vertical glowing attestation rails */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-10 left-1/2 -translate-x-1/2 w-[300px] sm:w-[400px] flex justify-between opacity-45"
                    >
                      <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-neon-blue to-transparent" />
                      <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-electric-blue to-transparent" />
                    </div>

                    <motion.div
                      style={{
                        rotateX: rotX,
                        rotateY: rotY,
                        transformStyle: 'preserve-3d',
                      }}
                      className="relative w-[290px] sm:w-[420px] h-[155px] sm:h-[175px]"
                    >
                      {PROTOCOL_LAYERS.map((layer, idx) => {
                        const meta = STRATUM_META[idx];
                        const Icon = meta.icon;
                        const active = idx === selected;
                        return (
                          <motion.button
                            key={layer.layer}
                            type="button"
                            onClick={() => pickLayer(idx)}
                            onMouseEnter={() => pickLayer(idx)}
                            initial={false}
                            animate={{
                              y: active ? meta.y3d : meta.y3d,
                              z: active ? meta.z3d + 46 : meta.z3d,
                              scale: active ? 1.07 : 0.96,
                              opacity: active ? 1 : 0.56,
                            }}
                            transition={{
                              type: 'spring',
                              stiffness: 130,
                              damping: 22,
                            }}
                            style={{
                              zIndex: active ? 40 : 20 - idx,
                            }}
                            className={`absolute inset-0 w-full h-full rounded-2xl p-[1px] text-left cursor-pointer focus:outline-none transition-[box-shadow] duration-300 ${
                              active
                                ? 'bg-[linear-gradient(135deg,rgba(244,247,255,0.85)_0%,rgba(0,184,255,0.75)_45%,rgba(10,108,255,0.45)_100%)] shadow-[0_24px_70px_-10px_rgba(0,184,255,0.65)]'
                                : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.32)_0%,rgba(10,108,255,0.16)_100%)]'
                            }`}
                          >
                            <div
                              className={`relative w-full h-full rounded-[15px] overflow-hidden px-5 py-4 flex flex-col justify-between backdrop-blur-md ${
                                active
                                  ? 'bg-[linear-gradient(135deg,rgba(10,48,118,0.88)_0%,rgba(4,12,28,0.9)_100%)]'
                                  : 'bg-[linear-gradient(135deg,rgba(6,17,38,0.78)_0%,rgba(2,6,14,0.85)_100%)]'
                              }`}
                            >
                              <StratumPlateVisual idx={idx} active={active} />

                              <div className="relative z-10 flex items-center gap-2.5">
                                <span
                                  className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
                                    active
                                      ? 'bg-electric-blue border-ice-white/75 text-ice-white'
                                      : 'bg-void/70 border-rule text-ice-blue/80'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </span>
                                <span className="font-mono text-[10px] tracking-[0.16em] text-neon-blue">
                                  LAYER {layer.layer}
                                </span>
                              </div>

                              <div className="relative z-10 max-w-[62%]">
                                <span className="block font-display font-bold text-sm sm:text-base text-ice-white uppercase leading-tight truncate">
                                  {layer.title}
                                </span>
                                <span className="block font-mono text-[8.5px] tracking-[0.14em] text-ice-blue/70 uppercase mt-0.5 truncate">
                                  {meta.short}
                                </span>
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </motion.div>

                    <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] tracking-[0.18em] text-ice-blue/70 uppercase">
                      Move cursor to tilt · Click any stratum to lock
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Stage Elevation Strip */}
            <div className="relative z-20 px-5 sm:px-6 py-3.5 border-t border-rule bg-void/75 backdrop-blur-md flex items-center justify-between gap-4 font-mono text-[9.5px] tracking-[0.16em] uppercase">
              <span className="text-muted-text">
                {viewMode === 'scan' ? 'Click any horizontal stratum band' : 'Isometric verification stack'}
              </span>
              <span className="text-ice-blue tabular-nums">
                VAULT // {current.layer} OF 05
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Bottom Full-Width Glass Dossier Specification Deck ─── */}
      <div className="relative z-10 mt-6 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.38)_0%,rgba(142,216,255,0.08)_48%,rgba(10,108,255,0.28)_100%)] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.8)]">
        <div className="rounded-[23px] bg-[linear-gradient(145deg,rgba(6,17,38,0.82)_0%,rgba(2,5,12,0.92)_100%)] backdrop-blur-xl p-6 sm:p-8 lg:p-10 flex flex-col gap-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.layer}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Active Layer Identity & Description */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full border border-rule bg-void/60 font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase">
                    Planned Protocol
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white uppercase tracking-[-0.02em]">
                    {current.title}
                  </h3>
                  <p className="font-mono text-xs sm:text-sm text-ice-blue tracking-[0.08em] uppercase mt-1.5">
                    {current.subtitle}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-muted-text leading-relaxed max-w-2xl">
                  {current.description}
                </p>
              </div>

              {/* Attributes & Elevation Telemetry Meter */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:border-l lg:border-rule lg:pl-8">
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.18em] text-muted-text uppercase mb-3">
                    Layer Components
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {current.attributes.map((attr) => (
                      <span
                        key={attr}
                        className="px-3.5 py-1.5 rounded-xl bg-electric-blue/15 border border-rule-strong font-mono text-[10px] tracking-[0.12em] text-ice-white uppercase"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Live 5-Bar Elevation Gauge */}
                <div>
                  <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase mb-2.5">
                    <span className="text-muted-text">Stack Elevation</span>
                    <span className="text-neon-blue">Level {current.layer} of 05</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {PIPELINE_ORDER.map((layerIdx) => {
                      const active = layerIdx === selected;
                      const reached = layerIdx >= selected;
                      return (
                        <button
                          key={layerIdx}
                          type="button"
                          onClick={() => pickLayer(layerIdx)}
                          className="flex flex-col gap-1.5 group focus:outline-none"
                          aria-label={`Jump to Layer ${PROTOCOL_LAYERS[layerIdx].layer}`}
                        >
                          <span
                            className={`h-2 w-full rounded-full transition-all duration-300 ${
                              active
                                ? 'bg-neon-blue shadow-[0_0_16px_rgba(0,184,255,0.9)]'
                                : reached
                                ? 'bg-electric-blue/50'
                                : 'bg-rule group-hover:bg-ice-blue/30'
                            }`}
                          />
                          <span
                            className={`font-mono text-[8.5px] tracking-[0.1em] uppercase transition-colors ${
                              active ? 'text-ice-white' : 'text-muted-text'
                            }`}
                          >
                            L{PROTOCOL_LAYERS[layerIdx].layer}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Honesty & Verification Pathway Strip */}
          <div className="pt-5 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] uppercase">
            <div className="flex flex-wrap items-center gap-2 text-muted-text">
              {PIPELINE_ORDER.map((layerIdx, pos) => {
                const active = layerIdx === selected;
                return (
                  <React.Fragment key={layerIdx}>
                    <button
                      type="button"
                      onClick={() => pickLayer(layerIdx)}
                      className={`transition-colors ${
                        active ? 'text-neon-blue font-semibold' : 'hover:text-ice-white'
                      }`}
                    >
                      {STRATUM_META[layerIdx].short}
                    </button>
                    {pos < PIPELINE_ORDER.length - 1 && (
                      <span className="text-rule-strong">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
