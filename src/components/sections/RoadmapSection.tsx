import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
} from 'lucide-react';
import { ROADMAP_MILESTONES } from '../../data/vestData';
import { IndexStamp } from '../ui/MotionPrimitives';

type YearFilter = 'ALL' | '2025' | '2026' | '2027';

export const RoadmapSection: React.FC = () => {
  const [filter, setFilter] = useState<YearFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string>('q4-2026');
  const [spot, setSpot] = useState({ x: 32, y: 38 });

  const visibleList = useMemo(
    () =>
      filter === 'ALL'
        ? ROADMAP_MILESTONES
        : ROADMAP_MILESTONES.filter((m) => m.year === filter),
    [filter]
  );

  const activeIdxInVisible = useMemo(() => {
    const found = visibleList.findIndex((m) => m.id === selectedId);
    return found >= 0 ? found : 0;
  }, [visibleList, selectedId]);

  const active = visibleList[activeIdxInVisible] ?? visibleList[0];
  const progressPct =
    visibleList.length > 1
      ? (activeIdxInVisible / (visibleList.length - 1)) * 100
      : 100;

  const stepQuarter = (dir: -1 | 1) => {
    const nextIdx = (activeIdxInVisible + dir + visibleList.length) % visibleList.length;
    setSelectedId(visibleList[nextIdx].id);
  };

  const handleFilterChange = (yr: YearFilter) => {
    setFilter(yr);
    const pool =
      yr === 'ALL'
        ? ROADMAP_MILESTONES
        : ROADMAP_MILESTONES.filter((m) => m.year === yr);
    if (!pool.some((m) => m.id === selectedId) && pool.length > 0) {
      setSelectedId(pool[0].id);
    }
  };

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  const [qLabel, yLabel] = active.quarter.split(' ');
  const isPending = active.statusType === 'pending-confirmation';

  return (
    <section
      id="roadmap"
      className="relative z-20 py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_80%_55%_at_76%_20%,#0E367E_0%,#051028_48%,#020408_100%)] border-y border-rule-strong"
    >
      {/* Opaque radial-masked architectural grid & deep sapphire atmospheres */}
      <div
        aria-hidden="true"
        className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 55% 40%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 55% 40%, black 20%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-[16%] w-[720px] h-[520px] rounded-full bg-[radial-gradient(ellipse,rgba(10,108,255,0.22)_0%,rgba(5,20,56,0.08)_48%,transparent_74%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[4%] bottom-[12%] w-[520px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10">
        <IndexStamp
          label="Protocol Roadmap"
        />

        {/* ─── Monumental Header + Year Filter Tabs & Steppers ─── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <h2 className="font-display font-bold uppercase text-[clamp(2.3rem,5.2vw,4.5rem)] leading-[0.93] tracking-[-0.03em] text-ice-white">
              BUILD
              <br />
              <span className="text-stroke-blue">SEQUENCE.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="text-sm sm:text-base text-muted-text max-w-md lg:text-right leading-relaxed">
              Nine documented quarters mapped from initial architecture through Mainnet,
              VEST Wallet, and VEST Card targets.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {/* Year Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter roadmap by year"
                className="inline-flex rounded-full border border-rule-strong bg-void/85 backdrop-blur-md p-1 gap-1"
              >
                {(['ALL', '2025', '2026', '2027'] as YearFilter[]).map((yr) => {
                  const isSelected = filter === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleFilterChange(yr)}
                      className={`relative px-4 py-1.5 rounded-full font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-void font-semibold'
                          : 'text-ice-blue/80 hover:text-ice-white'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="roadmap-year-pill"
                          className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_20px_rgba(0,184,255,0.65)]"
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="relative z-10">{yr}</span>
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next Stepper */}
              <div className="hidden sm:flex items-center gap-3">
                <span className="font-mono text-xs tracking-[0.16em] text-ice-blue tabular-nums">
                  {active.phase} / 09
                </span>
                <div className="flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => stepQuarter(-1)}
                    aria-label="Previous roadmap quarter"
                    className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepQuarter(1)}
                    aria-label="Next roadmap quarter"
                    className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Full-Width Double-Beveled Horizontal Station Rail ─── */}
        <div className="hidden sm:block mb-8 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.38)_0%,rgba(142,216,255,0.08)_50%,rgba(10,108,255,0.28)_100%)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]">
          <div className="rounded-[23px] bg-void/85 backdrop-blur-xl px-4 sm:px-8 pt-10 pb-6 overflow-x-auto no-scrollbar">
            <div className="min-w-[700px] relative">
              {/* Hairline baseline rail */}
              <div className="absolute left-6 right-6 top-[40px] h-[2px] bg-rule rounded-full" />
              {/* Glowing active progress beam */}
              <motion.div
                className="absolute left-6 top-[40px] h-[2px] rounded-full bg-gradient-to-r from-electric-blue via-neon-blue to-ice-white shadow-[0_0_18px_rgba(0,184,255,0.9)]"
                animate={{
                  width:
                    visibleList.length > 1
                      ? `calc(${progressPct}% * 0.92)`
                      : '0%',
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />

              <div className="relative flex items-start justify-between">
                {visibleList.map((m, idx) => {
                  const isActive = m.id === active.id;
                  const isPassed = idx < activeIdxInVisible;
                  const isPresent = m.id === 'q4-2026';

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      className="group flex flex-col items-center gap-3 focus:outline-none relative px-2 cursor-pointer"
                      aria-label={`View ${m.quarter}: ${m.title}`}
                    >
                      {/* Current Date Anchor Badge (Dec 2026) */}
                      {isPresent && (
                        <span className="absolute -top-7 font-mono text-[8.5px] tracking-[0.14em] text-void font-semibold uppercase px-2.5 py-0.5 rounded-full bg-neon-blue shadow-[0_0_18px_rgba(0,184,255,0.75)] whitespace-nowrap">
                          DEC 2026 · NOW
                        </span>
                      )}

                      <span
                        className={`font-mono text-[10px] tracking-[0.1em] transition-colors whitespace-nowrap ${
                          isActive
                            ? 'text-ice-white font-semibold'
                            : isPassed
                            ? 'text-ice-blue/80'
                            : 'text-muted-text group-hover:text-ice-white'
                        }`}
                      >
                        {m.quarter}
                      </span>

                      {/* Geometric Orbital Node */}
                      <div className="relative flex items-center justify-center w-7 h-7">
                        {isActive && (
                          <motion.span
                            layoutId="roadmap-active-halo"
                            className="absolute inset-0 rounded-full border border-neon-blue/80 bg-electric-blue/20 shadow-[0_0_24px_rgba(0,184,255,0.85)]"
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          />
                        )}
                        <span
                          className={`w-2.5 h-2.5 rounded-full border transition-all duration-300 ${
                            isActive
                              ? 'bg-ice-white border-neon-blue scale-125'
                              : isPassed
                              ? 'bg-electric-blue border-neon-blue'
                              : 'bg-void border-rule-strong group-hover:border-neon-blue'
                          }`}
                        />
                      </div>

                      <span
                        className={`font-mono text-[9px] tracking-[0.14em] uppercase transition-colors ${
                          isActive ? 'text-neon-blue' : 'text-muted-text/70'
                        }`}
                      >
                        PH {m.phase}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="sm:hidden mb-8 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.42)_0%,rgba(0,184,255,0.16)_52%,rgba(10,108,255,0.28)_100%)]">
          <div className="rounded-[23px] bg-[linear-gradient(145deg,rgba(6,18,44,0.95),rgba(2,5,12,0.98))] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[9px] tracking-[0.16em] text-muted-text uppercase">Current milestone</span>
                <div className="mt-1 font-display font-bold text-2xl text-ice-white">{active.quarter}</div>
              </div>
              {active.id === 'q4-2026' && <span className="rounded-full bg-neon-blue px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] text-void uppercase">Now</span>}
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-rule overflow-hidden">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-electric-blue to-neon-blue" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.3 }} />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] text-ice-blue uppercase">Phase {active.phase} · {activeIdxInVisible + 1} of {visibleList.length}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => stepQuarter(-1)} aria-label="Previous roadmap quarter" className="h-10 w-10 rounded-full border border-rule bg-void/70 text-ice-white"><ArrowLeft className="mx-auto h-4 w-4" /></button>
                <button type="button" onClick={() => stepQuarter(1)} aria-label="Next roadmap quarter" className="h-10 w-10 rounded-full border border-rule bg-void/70 text-ice-white"><ArrowRight className="mx-auto h-4 w-4" /></button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Monumental Full-Width Active Milestone Showcase Stage ─── */}
        <div
          onMouseMove={handleMouse}
          className="rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.5)_0%,rgba(0,184,255,0.2)_45%,rgba(10,108,255,0.3)_100%)] shadow-[0_36px_110px_-28px_rgba(0,0,0,0.9)] mb-6"
        >
          <div className="relative rounded-[27px] overflow-hidden bg-[linear-gradient(155deg,#07183B_0%,#030A18_54%,#02050B_100%)] p-7 sm:p-10 lg:p-14 min-h-[420px] flex flex-col justify-between gap-10">
            {/* Cursor-tracking sapphire spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-[background] duration-200"
              style={{
                background: `radial-gradient(560px circle at ${spot.x}% ${spot.y}%, rgba(10,108,255,0.22), transparent 64%)`,
              }}
            />
            <div className="cadastre-grid absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true" />
            {/* Corner optical reticles */}
            <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 w-5 h-5 border-t border-l border-neon-blue/55 rounded-tl-md" />
            <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 w-5 h-5 border-t border-r border-neon-blue/55 rounded-tr-md" />

            {/* Oversized ghost phase numeral watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute right-4 -bottom-8 font-mono font-medium tabular-nums text-[clamp(8rem,18vw,17rem)] leading-none tracking-[-0.04em] text-stroke-blue opacity-20"
            >
              {active.phase}
            </div>

            {/* Top Telemetry Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-neon-blue uppercase">
                  <CalendarDays className="w-3.5 h-3.5" />
                  Phase {active.phase} // 09
                </span>
                <span className="h-3.5 w-px bg-rule" />
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase px-3 py-1 rounded-full border ${
                    isPending
                      ? 'border-neon-blue/60 bg-electric-blue/20 text-ice-blue'
                      : 'border-rule bg-void/75 text-muted-text'
                  }`}
                >
                  {isPending ? (
                    <Clock className="w-3 h-3 text-neon-blue" />
                  ) : (
                    <Compass className="w-3 h-3 text-ice-blue" />
                  )}
                  {active.statusLabel}
                </span>
              </div>

              <span className="font-mono text-[10px] tracking-[0.16em] text-ice-blue/80 uppercase tabular-nums">
                {active.items.length} Documented Deliverables
              </span>
            </div>

            {/* Split Editorial Lockup + Deliverable Glass Cards Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              >
                {/* Left: Oversized Quarter Lockup & Title */}
                <div className="lg:col-span-5 flex flex-col gap-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-bold text-[52px] sm:text-[74px] leading-[0.86] tracking-[-0.035em] text-ice-white">
                      {qLabel}
                    </span>
                    <span className="font-display font-bold text-[40px] sm:text-[58px] leading-[0.86] tracking-[-0.03em] text-stroke-blue">
                      {yLabel}
                    </span>
                  </div>

                  <div className="h-[2px] w-28 rounded-full bg-gradient-to-r from-neon-blue via-electric-blue to-transparent" />

                  <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl leading-[0.98] tracking-[-0.02em] text-ice-white">
                    {active.title}
                  </h3>

                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase">
                    {isPending
                      ? 'Owner confirmation required before marking complete'
                      : 'Scheduled target window on development plan'}
                  </p>
                </div>

                {/* Right: Beveled Architectural Deliverable Cards */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {active.items.map((item, idx) => (
                    <motion.div
                      key={item}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.045, duration: 0.25 }}
                      className="group rounded-2xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.28)_0%,rgba(142,216,255,0.06)_60%,rgba(10,108,255,0.22)_100%)] hover:bg-[linear-gradient(135deg,rgba(0,184,255,0.65)_0%,rgba(10,108,255,0.35)_100%)] transition-all"
                    >
                      <div className="h-full rounded-[15px] bg-void/75 backdrop-blur-md p-4 sm:p-5 flex items-start gap-3.5">
                        <span className="w-8 h-8 rounded-xl bg-electric-blue/15 border border-neon-blue/40 flex items-center justify-center shrink-0 font-mono text-[10px] text-neon-blue">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0 flex flex-col gap-1">
                          <span className="text-sm sm:text-[15px] font-medium text-ice-white/95 leading-snug">
                            {item}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[8.5px] tracking-[0.14em] text-muted-text uppercase">
                            <CheckCircle2 className="w-2.5 h-2.5 opacity-50" />
                            {active.statusLabel}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Stage Hint */}
            <div className="relative z-10 pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase">
              <span>Use rail, cards below, or arrows to traverse sequence</span>
              <span className="text-ice-blue">Year Window: {active.year}</span>
            </div>
          </div>
        </div>

        {/* ─── Panoramic Phase Quick-Select Strip ─── */}
        <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {visibleList.map((m) => {
            const isActive = m.id === active.id;
            const pending = m.statusType === 'pending-confirmation';
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                onMouseEnter={() => setSelectedId(m.id)}
                  className={`relative w-[78vw] min-w-[78vw] min-h-[132px] snap-center text-left rounded-2xl p-[1px] transition-all duration-300 cursor-pointer sm:w-auto sm:min-w-0 ${
                  isActive
                    ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.8)_0%,rgba(0,184,255,0.45)_50%,rgba(10,108,255,0.3)_100%)] shadow-[0_18px_50px_-18px_rgba(10,108,255,0.6)]'
                    : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.16)_0%,rgba(142,216,255,0.04)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.36)_0%,rgba(10,108,255,0.2)_100%)]'
                }`}
              >
                <div
                    className={`relative rounded-[15px] p-3 sm:p-5 h-full min-h-[130px] flex flex-col justify-between gap-3 transition-colors duration-300 overflow-hidden ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,rgba(10,48,120,0.9)_0%,rgba(4,12,28,0.94)_100%)]'
                      : 'bg-obsidian/85 hover:bg-midnight-blue/60'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="roadmap-card-beam"
                      className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-neon-blue shadow-[0_0_14px_rgba(0,184,255,0.95)]"
                      transition={{ duration: 0.25 }}
                    />
                  )}

                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
                    <span className={isActive ? 'text-neon-blue font-semibold' : 'text-ice-blue/80'}>
                      PH {m.phase} · {m.quarter}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm sm:text-base text-ice-white uppercase leading-tight truncate">
                      {m.title}
                    </h4>
                    <div className="flex items-center justify-between gap-2 mt-1.5 font-mono text-[9.5px] tracking-[0.12em] uppercase">
                      <span className="text-muted-text tabular-nums">{m.items.length} Deliverables</span>
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          pending
                            ? 'border-neon-blue/40 bg-electric-blue/15 text-ice-blue'
                            : 'border-rule bg-void/70 text-muted-text'
                        }`}
                      >
                        {pending ? 'Pending' : 'Planned'}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
