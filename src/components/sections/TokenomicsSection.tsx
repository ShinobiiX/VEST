import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CircleDot,
  Lock,
  Milestone,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { TOKEN_ALLOCATIONS } from '../../data/vestData';
import { IndexStamp } from '../ui/MotionPrimitives';

type ViewMode = 'orbital' | 'towers' | 'vesting';

interface AllocationMeta {
  index: string;
  shortLabel: string;
  tag: string;
  accent: string;
  gradStart: string;
  gradEnd: string;
  vestingType: 'milestone' | 'locked' | 'tge-partial' | 'tge-full';
  vestingBadge: string;
}

const ALLOC_META: Record<string, AllocationMeta> = {
  foundation: {
    index: '01',
    shortLabel: 'Foundation',
    tag: 'ECOSYSTEM',
    accent: '#0A6CFF',
    gradStart: '#00C8FF',
    gradEnd: '#0A6CFF',
    vestingType: 'milestone',
    vestingBadge: 'Milestone Release',
  },
  team: {
    index: '02',
    shortLabel: 'Team',
    tag: 'CORE LOCK',
    accent: '#00B8FF',
    gradStart: '#8ED8FF',
    gradEnd: '#0088FF',
    vestingType: 'locked',
    vestingBadge: '2Y Lock → 2Y Linear',
  },
  collab: {
    index: '03',
    shortLabel: 'NEXA Collab',
    tag: 'STRATEGIC',
    accent: '#2B7FFF',
    gradStart: '#63A4FF',
    gradEnd: '#1044A8',
    vestingType: 'milestone',
    vestingBadge: 'Milestone Release',
  },
  treasury: {
    index: '04',
    shortLabel: 'Treasury',
    tag: 'RESERVE',
    accent: '#1854C4',
    gradStart: '#3B82F6',
    gradEnd: '#0A2C6B',
    vestingType: 'locked',
    vestingBadge: '2Y Lock → 2Y Release',
  },
  private: {
    index: '05',
    shortLabel: 'Private',
    tag: 'SEED / PRIV',
    accent: '#4C9AFF',
    gradStart: '#8ED8FF',
    gradEnd: '#1E5CC7',
    vestingType: 'tge-partial',
    vestingBadge: '20% TGE · 6M Rest',
  },
  public: {
    index: '06',
    shortLabel: 'Public / IDO',
    tag: 'OPEN TGE',
    accent: '#8ED8FF',
    gradStart: '#F4F7FF',
    gradEnd: '#38BDF8',
    vestingType: 'tge-full',
    vestingBadge: '100% at TGE',
  },
  partnerships: {
    index: '07',
    shortLabel: 'Partnerships',
    tag: 'GROWTH',
    accent: '#34619E',
    gradStart: '#6B96D4',
    gradEnd: '#112D59',
    vestingType: 'milestone',
    vestingBadge: 'Milestone Release',
  },
};

function vestingIcon(type: AllocationMeta['vestingType']) {
  if (type === 'locked') return Lock;
  if (type === 'tge-full') return Unlock;
  if (type === 'tge-partial') return Sparkles;
  return Milestone;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcBand(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
) {
  const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', outerStart.x, outerStart.y,
    'A', outerR, outerR, 0, largeArc, 0, outerEnd.x, outerEnd.y,
    'L', innerEnd.x, innerEnd.y,
    'A', innerR, innerR, 0, largeArc, 1, innerStart.x, innerStart.y,
    'Z',
  ].join(' ');
}

export const TokenomicsSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('foundation');
  const [viewMode, setViewMode] = useState<ViewMode>('orbital');
  const [spot, setSpot] = useState({ x: 42, y: 46 });

  const enriched = useMemo(() => {
    let cursorAngle = 0;
    const gap = 1.6;
    return TOKEN_ALLOCATIONS.map((item) => {
      const span = (item.percentage / 100) * 360;
      const startAngle = cursorAngle + gap / 2;
      const endAngle = cursorAngle + span - gap / 2;
      const midAngle = cursorAngle + span / 2;
      cursorAngle += span;
      return {
        ...item,
        meta: ALLOC_META[item.id],
        startAngle,
        endAngle,
        midAngle,
      };
    });
  }, []);

  const selectedIndex = Math.max(
    0,
    enriched.findIndex((item) => item.id === selectedId)
  );
  const selected = enriched[selectedIndex] ?? enriched[0];
  const SelectedVestIcon = vestingIcon(selected.meta.vestingType);

  const stepTranche = (dir: -1 | 1) => {
    const nextIdx = (selectedIndex + dir + enriched.length) % enriched.length;
    setSelectedId(enriched[nextIdx].id);
  };

  const handlePanelMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  const ticks = useMemo(() => Array.from({ length: 72 }, (_, i) => i * 5), []);

  return (
    <section
      id="tokenomics"
      className="relative z-20 py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_85%_60%_at_26%_28%,#0A245A_0%,#040B1B_48%,#020408_100%)] border-y border-rule-strong"
    >
      {/* Opaque radial-masked architectural grid & sapphire glows — hides global animated background */}
      <div
        aria-hidden="true"
        className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 45% 42%, black 22%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 45% 42%, black 22%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[12%] top-[20%] w-[680px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.24)_0%,rgba(6,25,64,0.08)_46%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] bottom-[16%] w-[520px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10">
        <IndexStamp
          label="Tokenomics"
          right="MAX SUPPLY: 1,000,000,000 $VEST (100.0%)"
        />

        {/* ─── Monumental Editorial Header + Mode Switcher & Stepper ─── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <h2 className="font-display font-bold uppercase text-[clamp(2.3rem,5.2vw,4.5rem)] leading-[0.93] tracking-[-0.03em] text-ice-white">
              1,000,000,000
              <br />
              <span className="text-stroke-blue">$VEST</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-ice-blue to-electric-blue">
                ENGINE.
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="text-sm sm:text-base text-muted-text max-w-md lg:text-right leading-relaxed">
              Seven documented tranches summing strictly to 100.0% of total supply. Switch
              instruments or isolate any tranche below.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {/* Instrument Mode Tabs */}
              <div
                role="tablist"
                aria-label="Tokenomics visualization mode"
                className="inline-flex rounded-full border border-rule-strong bg-void/85 backdrop-blur-md p-1 gap-1"
              >
                {(
                  [
                    { id: 'orbital', label: 'Orbital', icon: CircleDot },
                    { id: 'towers', label: 'Towers', icon: BarChart3 },
                    { id: 'vesting', label: 'Schedule', icon: CalendarClock },
                  ] as { id: ViewMode; label: string; icon: typeof CircleDot }[]
                ).map((mode) => {
                  const active = viewMode === mode.id;
                  const ModeIcon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setViewMode(mode.id)}
                      className={`relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'text-void font-semibold'
                          : 'text-ice-blue/80 hover:text-ice-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="tokenomics-mode-bg"
                          className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.65)]"
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <ModeIcon className="relative z-10 w-3.5 h-3.5" />
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next Stepper */}
              <div className="hidden sm:flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => stepTranche(-1)}
                  aria-label="Previous tranche"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepTranche(1)}
                  aria-label="Next tranche"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Interactive Proportional 100% Supply Distribution Ribbon ─── */}
        <div className="mb-6 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.35)_0%,rgba(142,216,255,0.08)_50%,rgba(10,108,255,0.28)_100%)]">
          <div className="rounded-[23px] bg-void/85 backdrop-blur-xl px-4 sm:px-6 py-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase">
              <span className="text-ice-blue">Proportional Supply Composition · 0% → 100%</span>
              <span className="text-neon-blue tabular-nums">
                Active: {selected.meta.shortLabel} ({selected.percentage}%)
              </span>
            </div>

            <div className="flex w-full h-9 rounded-2xl overflow-hidden gap-[3px] bg-obsidian p-1 border border-rule">
              {enriched.map((item) => {
                const isActive = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(item.id)}
                    onClick={() => setSelectedId(item.id)}
                    aria-label={`${item.category}: ${item.percentage}%`}
                    style={{
                      width: `${item.percentage}%`,
                      background: `linear-gradient(90deg, ${item.meta.gradEnd}, ${item.meta.gradStart})`,
                      opacity: isActive ? 1 : 0.4,
                      boxShadow: isActive ? '0 0 22px rgba(0,184,255,0.55)' : 'none',
                    }}
                    className={`h-full rounded-lg transition-all duration-300 relative overflow-hidden cursor-pointer flex items-center justify-center ${
                      isActive ? 'ring-1 ring-ice-white/80' : 'hover:opacity-75'
                    }`}
                  >
                    {item.percentage >= 12 && (
                      <span className="hidden sm:inline font-mono text-[9px] font-semibold tracking-[0.06em] text-void drop-shadow-sm truncate px-1">
                        {item.percentage}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ─── Main Split Architecture: Double-Beveled Instrument Stage (7) + Card Ledger (5) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Multi-Mode Precision Visualization Stage */}
          <div
            onMouseMove={handlePanelMouse}
            className="lg:col-span-7 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.45)_0%,rgba(0,184,255,0.16)_46%,rgba(10,108,255,0.3)_100%)] shadow-[0_32px_100px_-24px_rgba(0,0,0,0.88)]"
          >
            <div className="relative h-full min-h-[470px] sm:min-h-[550px] rounded-[23px] overflow-hidden bg-[linear-gradient(160deg,#06132C_0%,#030916_58%,#02050B_100%)] p-6 sm:p-9 flex flex-col justify-between">
              {/* Cursor-tracking sapphire spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-[background] duration-200"
                style={{
                  background: `radial-gradient(500px circle at ${spot.x}% ${spot.y}%, rgba(10,108,255,0.2), transparent 64%)`,
                }}
              />
              <div className="cadastre-grid absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true" />
              {/* Subtle corner optical reticles */}
              <div aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t border-l border-neon-blue/50 rounded-tl-md" />
              <div aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t border-r border-neon-blue/50 rounded-tr-md" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b border-l border-neon-blue/50 rounded-bl-md" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b border-r border-neon-blue/50 rounded-br-md" />

              {/* Top Stage Bar */}
              <div className="relative z-10 flex items-center justify-end gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
                <span className="px-3 py-1 rounded-full bg-void/70 border border-rule text-muted-text tabular-nums">
                  SUM · 100.0%
                </span>
              </div>

              {/* Stage Viewport */}
              <div className="relative z-10 flex-1 flex items-center justify-center my-4">
                <AnimatePresence mode="wait">
                  {viewMode === 'orbital' && (
                    <motion.div
                      key="orbital"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.04 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="relative w-full max-w-[450px] aspect-square flex items-center justify-center"
                    >
                      <svg
                        viewBox="0 0 500 500"
                        className="w-full h-full overflow-visible"
                        role="img"
                        aria-label="Interactive orbital allocation chart for 1,000,000,000 $VEST tokens"
                      >
                        <defs>
                          {enriched.map((item) => (
                            <linearGradient
                              key={`grad-${item.id}`}
                              id={`vest-grad-${item.id}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor={item.meta.gradStart} />
                              <stop offset="100%" stopColor={item.meta.gradEnd} />
                            </linearGradient>
                          ))}
                          <filter id="vest-arc-glow" x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="8" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* Outer slowly rotating compass dashed ring */}
                        <motion.circle
                          cx="250"
                          cy="250"
                          r="226"
                          fill="none"
                          stroke="rgba(142,216,255,0.16)"
                          strokeWidth="1"
                          strokeDasharray="3 9"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                          style={{ transformOrigin: '250px 250px' }}
                        />

                        {/* 72 degree chronograph ticks */}
                        {ticks.map((deg) => {
                          const isMajor = deg % 30 === 0;
                          const p1 = polarToCartesian(250, 250, isMajor ? 204 : 209, deg);
                          const p2 = polarToCartesian(250, 250, 217, deg);
                          return (
                            <line
                              key={deg}
                              x1={p1.x}
                              y1={p1.y}
                              x2={p2.x}
                              y2={p2.y}
                              stroke={
                                isMajor
                                  ? 'rgba(0,184,255,0.6)'
                                  : 'rgba(142,216,255,0.16)'
                              }
                              strokeWidth={isMajor ? 1.5 : 1}
                            />
                          );
                        })}

                        {/* Dark recessed aperture circle */}
                        <circle
                          cx="250"
                          cy="250"
                          r="134"
                          fill="rgba(2,6,16,0.82)"
                          stroke="rgba(142,216,255,0.2)"
                          strokeWidth="1"
                        />
                        <motion.circle
                          cx="250"
                          cy="250"
                          r="122"
                          fill="none"
                          stroke="rgba(0,184,255,0.3)"
                          strokeWidth="1"
                          strokeDasharray="6 14"
                          animate={{ rotate: -360 }}
                          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                          style={{ transformOrigin: '250px 250px' }}
                        />

                        {/* 7 Interactive Allocation Arc Bands */}
                        {enriched.map((item) => {
                          const isActive = item.id === selectedId;
                          const d = describeArcBand(
                            250,
                            250,
                            isActive ? 140 : 149,
                            isActive ? 198 : 182,
                            item.startAngle,
                            item.endAngle
                          );
                          const midOuter = polarToCartesian(
                            250,
                            250,
                            isActive ? 203 : 186,
                            item.midAngle
                          );
                          const midTip = polarToCartesian(250, 250, 234, item.midAngle);

                          return (
                            <g
                              key={item.id}
                              className="cursor-pointer focus:outline-none"
                              onMouseEnter={() => setSelectedId(item.id)}
                              onClick={() => setSelectedId(item.id)}
                              role="button"
                              tabIndex={0}
                              aria-label={`${item.category}: ${item.percentage}%`}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedId(item.id);
                                }
                              }}
                            >
                              <path
                                d={d}
                                fill={`url(#vest-grad-${item.id})`}
                                stroke={isActive ? '#F4F7FF' : 'rgba(2,4,8,0.85)'}
                                strokeWidth={isActive ? 1.6 : 1}
                                opacity={isActive ? 1 : 0.44}
                                filter={isActive ? 'url(#vest-arc-glow)' : undefined}
                                style={{
                                  transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                                }}
                              />
                              {isActive && (
                                <g className="pointer-events-none">
                                  <line
                                    x1={midOuter.x}
                                    y1={midOuter.y}
                                    x2={midTip.x}
                                    y2={midTip.y}
                                    stroke="#00B8FF"
                                    strokeWidth="1.6"
                                  />
                                  <circle cx={midTip.x} cy={midTip.y} r="4" fill="#F4F7FF" />
                                </g>
                              )}
                            </g>
                          );
                        })}
                      </svg>

                      {/* Center Obsidian Readout Aperture */}
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-16">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={selected.id}
                            initial={{ opacity: 0, scale: 0.9, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.06, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col items-center"
                          >
                            <span className="font-mono text-[9.5px] tracking-[0.2em] text-neon-blue uppercase">
                              [{selected.meta.index}] · {selected.meta.tag}
                            </span>
                            <span className="font-display font-bold text-[44px] sm:text-[54px] leading-none tracking-[-0.03em] text-ice-white tabular-nums mt-1">
                              {selected.percentage}%
                            </span>
                            <span className="font-mono text-xs text-ice-blue tracking-[0.12em] tabular-nums mt-2">
                              {selected.tokens}
                            </span>
                            <span className="font-mono text-[9px] text-muted-text uppercase tracking-[0.18em] mt-0.5">
                              $VEST TOKENS
                            </span>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {viewMode === 'towers' && (
                    <motion.div
                      key="towers"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-[380px] flex flex-col justify-end pt-6"
                    >
                      <div className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end h-[290px] border-b border-rule-strong px-1 relative">
                        {/* Subtle elevation reference guide lines */}
                        {[25, 50, 75, 100].map((g) => (
                          <div
                            key={g}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rule"
                            style={{ bottom: `${g}%` }}
                          />
                        ))}

                        {enriched.map((item) => {
                          const isActive = item.id === selectedId;
                          const pctHeight = Math.max((item.percentage / 35) * 100, 18);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setSelectedId(item.id)}
                              onClick={() => setSelectedId(item.id)}
                              className="relative z-10 h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
                            >
                              <span
                                className={`font-mono text-[10px] sm:text-xs tabular-nums mb-2 transition-colors ${
                                  isActive
                                    ? 'text-neon-blue font-semibold'
                                    : 'text-muted-text'
                                }`}
                              >
                                {item.percentage}%
                              </span>
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${pctHeight}%` }}
                                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                className="w-full relative rounded-t-2xl overflow-hidden border-t-2 border-x"
                                style={{
                                  borderTopColor: isActive ? '#F4F7FF' : item.meta.gradStart,
                                  borderLeftColor: isActive
                                    ? '#00B8FF'
                                    : 'rgba(142,216,255,0.2)',
                                  borderRightColor: isActive
                                    ? '#00B8FF'
                                    : 'rgba(142,216,255,0.2)',
                                  background: isActive
                                    ? `linear-gradient(180deg, ${item.meta.gradStart} 0%, ${item.meta.gradEnd} 45%, rgba(4,12,28,0.88) 100%)`
                                    : `linear-gradient(180deg, ${item.meta.accent} 0%, rgba(6,17,38,0.55) 100%)`,
                                  opacity: isActive ? 1 : 0.55,
                                  boxShadow: isActive
                                    ? '0 0 40px rgba(0,184,255,0.5)'
                                    : 'none',
                                }}
                              >
                                <div className="cadastre-grid absolute inset-0 opacity-35 pointer-events-none" />
                              </motion.div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-7 gap-2.5 sm:gap-4 mt-3 px-1">
                        {enriched.map((item) => {
                          const isActive = item.id === selectedId;
                          return (
                            <span
                              key={item.id}
                              className={`text-center font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.06em] truncate transition-colors ${
                                isActive ? 'text-ice-white font-semibold' : 'text-muted-text'
                              }`}
                            >
                              {item.meta.shortLabel}
                            </span>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {viewMode === 'vesting' && (
                    <motion.div
                      key="vesting"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full flex flex-col gap-3.5 py-2"
                    >
                      <div className="grid grid-cols-12 items-center font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase border-b border-rule pb-2.5">
                        <span className="col-span-4">Tranche</span>
                        <div className="col-span-8 flex justify-between">
                          <span>TGE</span>
                          <span>6M</span>
                          <span>2Y Lock</span>
                          <span>4Y End</span>
                        </div>
                      </div>

                      {enriched.map((item) => {
                        const isActive = item.id === selectedId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setSelectedId(item.id)}
                            onClick={() => setSelectedId(item.id)}
                            className={`grid grid-cols-12 items-center gap-3 px-3 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                              isActive
                                ? 'border-neon-blue/60 bg-electric-blue/15 opacity-100'
                                : 'border-transparent hover:border-rule hover:bg-void/40 opacity-65 hover:opacity-100'
                            }`}
                          >
                            <div className="col-span-4 flex flex-col min-w-0">
                              <span className="font-mono text-[10px] sm:text-[11px] text-ice-white truncate">
                                {item.meta.shortLabel}
                              </span>
                              <span className="font-mono text-[9px] text-neon-blue tabular-nums">
                                {item.percentage}% · {item.meta.vestingBadge}
                              </span>
                            </div>

                            <div className="col-span-8 relative h-5 rounded-full overflow-hidden bg-obsidian border border-rule flex items-center">
                              {item.meta.vestingType === 'tge-full' && (
                                <div className="absolute left-0 top-0 bottom-0 w-4 rounded-full bg-neon-blue shadow-[0_0_16px_rgba(0,184,255,0.95)]" />
                              )}
                              {item.meta.vestingType === 'tge-partial' && (
                                <>
                                  <div className="absolute left-0 top-0 bottom-0 w-[6%] rounded-l-full bg-ice-white" />
                                  <div className="absolute left-[6%] top-1 bottom-1 w-[26%] rounded-r-full bg-gradient-to-r from-neon-blue to-electric-blue" />
                                </>
                              )}
                              {item.meta.vestingType === 'locked' && (
                                <>
                                  <div className="absolute left-0 top-1 bottom-1 w-[50%] rounded-l-full bg-midnight-blue border-r border-neon-blue flex items-center justify-center">
                                    <span className="font-mono text-[8px] text-ice-white/75 tracking-[0.12em]">
                                      LOCKED
                                    </span>
                                  </div>
                                  <div className="absolute left-[50%] top-1 bottom-1 right-0 rounded-r-full bg-gradient-to-r from-electric-blue to-neon-blue" />
                                </>
                              )}
                              {item.meta.vestingType === 'milestone' && (
                                <div className="absolute inset-x-1 top-1 bottom-1 rounded-full border border-dashed border-ice-blue/60 bg-[repeating-linear-gradient(90deg,rgba(10,108,255,0.4)_0px,rgba(10,108,255,0.4)_12px,transparent_12px,transparent_18px)]" />
                              )}
                            </div>
                          </button>
                        );
                      })}

                      <p className="font-mono text-[9px] tracking-[0.12em] text-muted-text uppercase pt-2 border-t border-rule">
                        Bands reflect documented release terms only — dashed tracks denote milestone-based schedules.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Stage Footer */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase pt-4 border-t border-rule">
                <span className="inline-flex items-center gap-2 text-neon-blue">
                  <SelectedVestIcon className="w-3.5 h-3.5" />
                  {selected.meta.vestingBadge}
                </span>
                <span className="text-ice-blue/80">Hover or click any tranche</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Separated Double-Beveled Allocation Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:justify-between lg:gap-2.5">
            {enriched.map((item) => {
              const isActive = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedId(item.id)}
                  onClick={() => setSelectedId(item.id)}
                  className={`relative w-full min-h-[126px] text-left rounded-2xl p-[1px] transition-all duration-300 cursor-pointer active:scale-[0.98] lg:min-h-0 lg:flex-1 ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.42)_48%,rgba(10,108,255,0.28)_100%)] shadow-[0_18px_48px_-18px_rgba(10,108,255,0.65)]'
                      : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.16)_0%,rgba(142,216,255,0.04)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.34)_0%,rgba(10,108,255,0.2)_100%)]'
                  }`}
                >
                  <div
                    className={`relative w-full h-full rounded-[15px] px-3.5 sm:px-5 py-3.5 flex flex-col justify-center gap-2.5 overflow-hidden transition-colors duration-300 ${
                      isActive
                        ? 'bg-[linear-gradient(135deg,rgba(10,48,120,0.9)_0%,rgba(4,12,28,0.94)_100%)]'
                        : 'bg-obsidian/85 hover:bg-midnight-blue/60'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="ledger-active-edge"
                        className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-neon-blue shadow-[0_0_16px_rgba(0,184,255,0.95)]"
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}

                    <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <span className="font-mono text-[10px] text-muted-text shrink-0">
                          {item.meta.index}
                        </span>
                        <span
                          className={`min-w-0 font-display font-bold text-[10px] sm:text-[15px] uppercase tracking-[-0.01em] leading-tight break-words transition-colors ${
                            isActive ? 'text-ice-white' : 'text-ice-white/80'
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>

                      <span
                        className={`font-display font-bold text-lg sm:text-xl tabular-nums shrink-0 ${
                          isActive ? 'text-neon-blue' : 'text-ice-blue/85'
                        }`}
                      >
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 text-[9px] sm:text-[10.5px] font-mono">
                      <span className="text-muted-text tabular-nums truncate">
                        {item.tokens} $VEST
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[9px] tracking-[0.08em] uppercase ${
                          isActive
                            ? 'border-neon-blue/50 bg-void/70 text-ice-blue'
                            : 'border-rule bg-void/50 text-muted-text'
                        }`}
                      >
                        {item.meta.vestingBadge}
                      </span>
                    </div>

                    <div className="w-full h-[3px] rounded-full bg-rule overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(item.percentage / 35) * 100}%` }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${item.meta.gradEnd}, ${item.meta.gradStart})`,
                          opacity: isActive ? 1 : 0.45,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── Full-Width Selected Tranche Specification & Vesting Dossier ─── */}
        <div className="mt-6 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.42)_0%,rgba(142,216,255,0.08)_48%,rgba(10,108,255,0.28)_100%)] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]">
          <div className="rounded-[23px] bg-[linear-gradient(135deg,rgba(8,22,52,0.92)_0%,rgba(2,5,12,0.96)_100%)] p-6 sm:p-9 relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10"
              >
                <div className="md:col-span-3 flex items-baseline gap-3">
                  <span className="font-display font-bold text-5xl sm:text-6xl leading-none text-stroke-blue tabular-nums">
                    {selected.percentage}%
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase tabular-nums">
                    0{selectedIndex + 1} / 0{enriched.length}
                  </span>
                </div>

                <div className="md:col-span-4 md:border-l md:border-rule md:pl-7 flex flex-col gap-1.5">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted-text uppercase">
                    Selected Allocation · {selected.meta.tag}
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white uppercase">
                    {selected.category}
                  </h3>
                  <span className="font-mono text-xs text-ice-blue tabular-nums">
                    {selected.tokens} $VEST
                  </span>
                </div>

                <div className="md:col-span-5 md:border-l md:border-rule md:pl-7 flex flex-col gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                    <SelectedVestIcon className="w-3.5 h-3.5" />
                    Documented Vesting Schedule
                  </span>
                  <p className="text-sm sm:text-base text-ice-white/90 leading-relaxed">
                    {selected.vesting}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
