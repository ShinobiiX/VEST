import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Coins,
  Compass,
  FileCheck2,
  Layers,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { FAQ_ITEMS } from '../../data/vestData';
import { IndexStamp } from '../ui/MotionPrimitives';

const FAQ_META = [
  {
    index: '01',
    category: 'OVERVIEW',
    jumpLabel: 'Explore Vision',
    jumpHref: '#vision',
    icon: Compass,
  },
  {
    index: '02',
    category: 'ECOSYSTEM',
    jumpLabel: 'View 7 Protocol Plates',
    jumpHref: '#ecosystem',
    icon: Layers,
  },
  {
    index: '03',
    category: 'MARKETPLACE',
    jumpLabel: 'Inspect Asset Archive',
    jumpHref: '#marketplace',
    icon: Building2,
  },
  {
    index: '04',
    category: 'TOKENOMICS',
    jumpLabel: 'Open Token Engine',
    jumpHref: '#tokenomics',
    icon: Coins,
  },
  {
    index: '05',
    category: 'STATUS',
    jumpLabel: 'View Protocol Roadmap',
    jumpHref: '#roadmap',
    icon: ShieldCheck,
  },
];

export const FaqSection: React.FC<{ onNavigate: (href: string) => void }> = ({
  onNavigate,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [spot, setSpot] = useState({ x: 36, y: 40 });

  const safeIdx = activeIdx >= 0 ? activeIdx : 0;
  const current = FAQ_ITEMS[safeIdx];
  const meta = FAQ_META[safeIdx] ?? FAQ_META[0];
  const ActiveIcon = meta.icon;

  const step = (dir: -1 | 1) => {
    setActiveIdx((prev) => {
      const base = prev >= 0 ? prev : 0;
      return (base + dir + FAQ_ITEMS.length) % FAQ_ITEMS.length;
    });
  };

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  return (
    <section
      id="faq"
      className="relative z-20 py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_80%_58%_at_78%_28%,#0B2860_0%,#040B1B_48%,#020408_100%)] border-t border-rule-strong"
    >
      {/* Opaque radial-masked architectural grid & sapphire light pools — hides global animated background */}
      <div
        aria-hidden="true"
        className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 62% 38%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 62% 38%, black 20%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[10%] top-[20%] w-[640px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.22)_0%,rgba(6,20,52,0.08)_46%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[6%] bottom-[14%] w-[480px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10">
        <IndexStamp
          label="FAQ"
        />

        {/* ─── Monumental Header + Live Query Counter & Stepper ─── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <h2 className="font-display font-bold uppercase text-[clamp(2.3rem,5.2vw,4.5rem)] leading-[0.93] tracking-[-0.03em] text-ice-white">
              ASKED &amp;
              <br />
              <span className="text-stroke-blue">VERIFIED.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="text-sm sm:text-base text-muted-text max-w-md lg:text-right leading-relaxed">
              Clear, restrained answers grounded strictly in VEST&apos;s documented
              specifications — no hype, no unverified claims.
            </p>

            <div className="hidden lg:flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.16em] text-ice-blue tabular-nums">
                {meta.index} / 0{FAQ_ITEMS.length}
              </span>
              <div className="flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous question"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next question"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Desktop: Monumental Full-Width Spotlight Stage + 5-Tile Selector Deck ─── */}
        <div className="hidden lg:flex flex-col gap-5">
          {/* Quick Category Jump Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {FAQ_META.map((itemMeta, idx) => {
              const Icon = itemMeta.icon;
              const isActive = idx === safeIdx;
              return (
                <button
                  key={itemMeta.category}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-all cursor-pointer ${
                    isActive
                      ? 'border-neon-blue bg-electric-blue/25 text-ice-white shadow-[0_0_24px_rgba(0,184,255,0.28)]'
                      : 'border-rule bg-void/65 text-muted-text hover:border-rule-strong hover:text-ice-white'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-neon-blue' : 'text-ice-blue/60'}`} />
                  <span>{itemMeta.category}</span>
                </button>
              );
            })}
          </div>

          {/* Monumental Illuminated Response Stage */}
          <div
            onMouseMove={handleMouse}
            className="rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.52)_0%,rgba(0,184,255,0.22)_46%,rgba(10,108,255,0.34)_100%)] shadow-[0_36px_110px_-28px_rgba(0,0,0,0.9)]"
          >
            <div className="relative rounded-[27px] overflow-hidden bg-[linear-gradient(155deg,#071A40_0%,#030916_56%,#02050B_100%)] p-10 xl:p-14 min-h-[380px] flex flex-col justify-between gap-8">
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

              {/* Colossal ghost query numeral */}
              <AnimatePresence mode="wait">
                <motion.span
                  key={`wm-${meta.index}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.28 }}
                  className="pointer-events-none select-none absolute right-6 -bottom-8 font-mono font-medium tabular-nums text-[190px] leading-none tracking-[-0.04em] text-stroke-blue opacity-20"
                >
                  {meta.index}
                </motion.span>
              </AnimatePresence>

              {/* Top Telemetry Bar */}
              <div className="relative z-10 flex items-center justify-between gap-4 border-b border-rule pb-5">
                <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] uppercase">
                  <span className="w-8 h-8 rounded-xl bg-electric-blue/20 border border-neon-blue/50 flex items-center justify-center text-neon-blue">
                    <ActiveIcon className="w-4 h-4" />
                  </span>
                  <span className="text-neon-blue">
                    Query // {meta.index} · {meta.category}
                  </span>
                </div>

                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rule-strong bg-void/70 font-mono text-[9.5px] tracking-[0.16em] text-ice-blue uppercase">
                  <FileCheck2 className="w-3.5 h-3.5 text-neon-blue" />
                  Source: Project Docs
                </span>
              </div>

              {/* Main Editorial Question & Answer */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.q}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 grid grid-cols-12 gap-8 items-start my-auto"
                >
                  <div className="col-span-6">
                    <h3 className="font-display font-bold text-2xl xl:text-[34px] leading-[1.08] tracking-[-0.025em] text-ice-white">
                      {current.q}
                    </h3>
                  </div>

                  <div className="col-span-6 border-l border-rule pl-8 flex flex-col gap-5">
                    <p className="text-base xl:text-lg text-ice-white/85 leading-relaxed">
                      {current.a}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Action Bar */}
              <div className="relative z-10 pt-5 border-t border-rule flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate(meta.jumpHref)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-5 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_26px_rgba(10,108,255,0.48)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>{meta.jumpLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <span className="font-mono text-[10px] tracking-[0.16em] text-muted-text uppercase tabular-nums">
                  Verified Record · {meta.index} of 0{FAQ_ITEMS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom 5-Tile Interactive Question Selector Matrix */}
          <div className="grid grid-cols-5 gap-3">
            {FAQ_ITEMS.map((item, idx) => {
              const itemMeta = FAQ_META[idx] ?? FAQ_META[0];
              const Icon = itemMeta.icon;
              const isActive = idx === safeIdx;
              return (
                <button
                  key={item.q}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className={`relative text-left rounded-2xl p-[1px] transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.45)_50%,rgba(10,108,255,0.3)_100%)] shadow-[0_18px_48px_-16px_rgba(10,108,255,0.65)]'
                      : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.16)_0%,rgba(142,216,255,0.04)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.36)_0%,rgba(10,108,255,0.22)_100%)]'
                  }`}
                >
                  <div
                    className={`relative rounded-[15px] p-4 h-full min-h-[124px] flex flex-col justify-between gap-3 overflow-hidden transition-colors duration-300 ${
                      isActive
                        ? 'bg-[linear-gradient(145deg,rgba(10,48,120,0.92)_0%,rgba(4,12,28,0.95)_100%)]'
                        : 'bg-obsidian/85 hover:bg-midnight-blue/60'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="faq-tile-beam"
                        className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-neon-blue shadow-[0_0_14px_rgba(0,184,255,0.95)]"
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] tracking-[0.14em] ${
                          isActive ? 'text-neon-blue font-semibold' : 'text-muted-text'
                        }`}
                      >
                        Q{itemMeta.index}
                      </span>
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          isActive ? 'text-neon-blue' : 'text-ice-blue/50'
                        }`}
                      />
                    </div>

                    <span
                      className={`font-display font-bold text-xs xl:text-[13px] leading-snug line-clamp-3 transition-colors ${
                        isActive ? 'text-ice-white' : 'text-ice-white/75'
                      }`}
                    >
                      {item.q}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── Mobile & Tablet: Double-Beveled Accordion Stack ─── */}
        <div className="lg:hidden">
          <div className="mb-3 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-ice-blue uppercase">
            <span>Swipe questions</span>
            <span className="text-neon-blue">{String(Math.max(0, safeIdx) + 1).padStart(2, '0')} / 0{FAQ_ITEMS.length}</span>
          </div>
          <div className="-mx-5 flex items-start snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
          {FAQ_ITEMS.map((item, idx) => {
            const itemMeta = FAQ_META[idx] ?? FAQ_META[0];
            const isOpen = idx === activeIdx;
            return (
              <div
                key={item.q}
                className={`w-[84vw] min-w-[84vw] snap-center rounded-2xl p-[1px] transition-all duration-300 sm:w-[70vw] sm:min-w-[70vw] ${
                  isOpen
                    ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.75)_0%,rgba(0,184,255,0.45)_50%,rgba(10,108,255,0.28)_100%)]'
                    : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.18)_0%,rgba(142,216,255,0.05)_100%)]'
                }`}
              >
                <div
                  className={`rounded-[15px] overflow-hidden ${
                    isOpen
                      ? 'bg-[linear-gradient(155deg,rgba(10,48,120,0.92)_0%,rgba(4,10,24,0.95)_100%)]'
                      : 'bg-obsidian/90'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveIdx(isOpen ? -1 : idx)}
                    className="w-full p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 text-left"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[8px] sm:text-[9.5px] tracking-[0.1em] sm:tracking-[0.16em] text-neon-blue uppercase">
                          {itemMeta.index} // {itemMeta.category}
                        </span>
                        <span className="font-display font-bold text-base sm:text-lg text-ice-white leading-snug">
                          {item.q}
                        </span>
                      </div>
                    </div>
                    <Plus
                      className={`w-5 h-5 text-neon-blue shrink-0 mt-1.5 transition-transform duration-300 ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-3 border-t border-rule flex flex-col gap-4">
                          <p className="text-sm text-ice-white/85 leading-relaxed">
                            {item.a}
                          </p>
                          <button
                            type="button"
                            onClick={() => onNavigate(itemMeta.jumpHref)}
                            className="self-start inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-neon-blue uppercase"
                          >
                            <span>{itemMeta.jumpLabel}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
};
