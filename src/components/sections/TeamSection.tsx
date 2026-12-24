import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, AtSign } from 'lucide-react';
import { TEAM_MEMBERS } from '../../data/vestData';
import { IndexStamp } from '../ui/MotionPrimitives';

export const TeamSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 38 });
  const plateRef = useRef<HTMLDivElement>(null);

  const active = TEAM_MEMBERS[activeIdx];
  const [founder, ...contributors] = TEAM_MEMBERS;

  const step = (dir: -1 | 1) => {
    setActiveIdx((prev) => (prev + dir + TEAM_MEMBERS.length) % TEAM_MEMBERS.length);
  };

  const handlePlateMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!plateRef.current) return;
    const r = plateRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * 12,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePlateLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 38 });
  };

  return (
    <section
      id="team"
      className="relative z-20 py-24 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_78%_60%_at_18%_68%,#0A2760_0%,#040B1B_50%,#020408_100%)] border-t border-rule"
    >
      {/* Opaque radial-masked architectural grid & sapphire light pools */}
      <div
        aria-hidden="true"
        className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 32% 52%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 32% 52%, black 20%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[8%] top-[24%] w-[600px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.22)_0%,rgba(6,22,58,0.08)_46%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] bottom-[16%] w-[460px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10">
        <IndexStamp
          label="Core Architects"
        />

        {/* ─── Monumental Editorial Header + Live Counter & Steppers ─── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <h2 className="font-display font-bold uppercase text-[clamp(2.3rem,5.2vw,4.5rem)] leading-[0.93] tracking-[-0.03em] text-ice-white">
              CORE
              <br />
              <span className="text-stroke-blue">ARCHITECTS.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="text-sm sm:text-base text-muted-text max-w-md lg:text-right leading-relaxed">
              Seven documented core contributors building Vinci&apos;s Estate. Select any
              contributor to focus their official credential plate.
            </p>

            <div className="flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.16em] text-ice-blue tabular-nums">
                {active.index} / 0{TEAM_MEMBERS.length}
              </span>
              <div className="flex rounded-full overflow-hidden border border-rule-strong divide-x divide-rule bg-void/80 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous team member"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next team member"
                  className="w-10 h-10 flex items-center justify-center text-ice-white hover:bg-electric-blue transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Unboxed Asymmetric Editorial Showcase: 3D Monolith Plate (5) + Bento Roster (7) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT (5 cols): Sticky 3D Tilting Metallic Credential Monolith */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 flex justify-center">
            <div
              ref={plateRef}
              onMouseMove={handlePlateMove}
              onMouseLeave={handlePlateLeave}
              className="relative w-full max-w-[420px] aspect-[4/5] transition-transform duration-300 ease-out will-change-transform"
              style={{
                transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {/* Luminous outer beveled metallic rim */}
              <div className="w-full h-full rounded-[32px] p-[1px] bg-[linear-gradient(145deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.38)_36%,rgba(10,108,255,0.18)_70%,rgba(244,247,255,0.4)_100%)] shadow-[0_38px_100px_-24px_rgba(0,0,0,0.92),0_0_70px_-26px_rgba(10,108,255,0.68)]">
                <div className="relative w-full h-full rounded-[31px] bg-[linear-gradient(160deg,#092254_0%,#030816_56%,#071A40_100%)] p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
                  {/* Recessed subtle hairline frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[9px] rounded-[23px] border border-ice-white/15"
                  />

                  {/* Cursor-tracking specular light sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-[background] duration-200"
                    style={{
                      background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(0,184,255,0.28), transparent 60%)`,
                    }}
                  />

                  {/* Subtle architectural grid texture inside plate */}
                  <div className="cadastre-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />

                  {/* Top Credential Strip */}
                  <div className="relative z-10 flex items-center justify-between gap-2 border-b border-rule pb-3.5 font-mono text-[10px] tracking-[0.18em] uppercase">
                    <span className="px-3 py-1 rounded-full border border-ice-blue/30 bg-void/70 text-ice-white">
                      {active.department}
                    </span>
                  </div>

                  {/* Center Dual-Ring Rotating Orbital Reticle + Giant Monogram */}
                  <div className="relative z-10 flex-1 flex items-center justify-center my-4">
                    <motion.svg
                      viewBox="0 0 260 260"
                      className="absolute w-56 h-56 sm:w-64 sm:h-64 pointer-events-none"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
                      aria-hidden="true"
                    >
                      <circle
                        cx="130"
                        cy="130"
                        r="116"
                        fill="none"
                        stroke="rgba(142,216,255,0.2)"
                        strokeWidth="1"
                        strokeDasharray="4 9"
                      />
                      <circle
                        cx="130"
                        cy="130"
                        r="90"
                        fill="none"
                        stroke="rgba(0,184,255,0.34)"
                        strokeWidth="1.2"
                      />
                      <line x1="130" y1="6" x2="130" y2="28" stroke="#00B8FF" strokeWidth="1.6" />
                      <line x1="130" y1="232" x2="130" y2="254" stroke="#00B8FF" strokeWidth="1.6" />
                      <line x1="6" y1="130" x2="28" y2="130" stroke="#00B8FF" strokeWidth="1.6" />
                      <line x1="232" y1="130" x2="254" y2="130" stroke="#00B8FF" strokeWidth="1.6" />
                    </motion.svg>

                    <motion.svg
                      viewBox="0 0 200 200"
                      className="absolute w-40 h-40 sm:w-48 sm:h-48 pointer-events-none"
                      animate={{ rotate: -360 }}
                      transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                      aria-hidden="true"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="72"
                        fill="none"
                        stroke="rgba(142,216,255,0.16)"
                        strokeWidth="1"
                        strokeDasharray="2 7"
                      />
                    </motion.svg>

                    {/* Soft sapphire core halo */}
                    <div
                      aria-hidden="true"
                      className="absolute w-40 h-40 rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.42)_0%,transparent_70%)] blur-2xl"
                    />

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={active.id}
                        initial={{ opacity: 0, scale: 0.86, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.06, y: -10 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex flex-col items-center justify-center text-center"
                      >
                        <span className="font-display font-bold text-[88px] sm:text-[108px] leading-none tracking-[-0.04em] text-transparent bg-clip-text bg-gradient-to-b from-ice-white via-ice-blue to-electric-blue select-none">
                          {active.initials}
                        </span>
                        <span className="mt-3 px-3 py-1 rounded-full border border-rule bg-void/75 font-mono text-[8.5px] tracking-[0.2em] text-muted-text uppercase">
                          Official Portrait Pending
                        </span>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Bottom Verified Documented Identity Dock */}
                  <div className="relative z-10 rounded-2xl border border-ice-white/15 bg-void/75 backdrop-blur-md p-4 sm:p-5">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={active.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22 }}
                        className="flex flex-col gap-1"
                      >
                        <h3 className="font-display font-bold uppercase text-xl sm:text-2xl leading-tight text-ice-white">
                          {active.name}
                        </h3>
                        {active.handle && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-neon-blue tracking-[0.06em]">
                            <AtSign className="w-3 h-3" />
                            {active.handle}
                          </span>
                        )}
                        <p className="text-xs sm:text-sm text-ice-white/80 mt-1 leading-snug">
                          {active.role}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT (7 cols): Asymmetric Editorial Glass Dossier Bento */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Flagship Founder Anchor Plate (01 — S.U. VINCI) */}
            {(() => {
              const isActive = activeIdx === 0;
              return (
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(0)}
                  onClick={() => setActiveIdx(0)}
                  className={`relative w-full text-left rounded-3xl p-[1px] transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.48)_45%,rgba(10,108,255,0.32)_100%)] shadow-[0_24px_65px_-20px_rgba(10,108,255,0.7)]'
                      : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.28)_0%,rgba(142,216,255,0.08)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.52)_0%,rgba(10,108,255,0.28)_100%)]'
                  }`}
                >
                  <div
                    className={`relative rounded-[23px] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 overflow-hidden transition-colors duration-300 ${
                      isActive
                        ? 'bg-[linear-gradient(135deg,rgba(10,50,124,0.92)_0%,rgba(4,12,28,0.95)_100%)]'
                        : 'bg-[linear-gradient(135deg,#071633_0%,#030816_100%)]'
                    }`}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span
                        className={`w-16 h-16 rounded-2xl border flex items-center justify-center font-display font-bold text-2xl shrink-0 transition-all duration-300 ${
                          isActive
                            ? 'bg-electric-blue border-ice-white text-ice-white shadow-[0_0_26px_rgba(0,184,255,0.65)]'
                            : 'bg-obsidian border-rule-strong text-ice-blue'
                        }`}
                      >
                        {founder.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase mb-1">
                          <span className="text-neon-blue tabular-nums">{founder.index}</span>
                          <span className="px-2.5 py-0.5 rounded-full border border-rule bg-void/70 text-ice-blue">
                            {founder.department}
                          </span>
                        </div>
                        <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl text-ice-white leading-tight truncate">
                          {founder.name}
                        </h3>
                        <p className="text-sm text-ice-white/80 mt-0.5">{founder.role}</p>
                      </div>
                    </div>

                  </div>
                </button>
              );
            })()}

            {/* 2-Column Glass Identity Grid for Core Contributors (02–07) */}
            <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:px-0 sm:pb-0">
              {contributors.map((member, offset) => {
                const idx = offset + 1;
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    className={`relative w-[82vw] min-w-[82vw] snap-center text-left rounded-3xl p-[1px] transition-all duration-300 cursor-pointer sm:w-auto sm:min-w-0 ${
                      isActive
                        ? 'bg-[linear-gradient(135deg,rgba(142,216,255,0.85)_0%,rgba(0,184,255,0.45)_48%,rgba(10,108,255,0.3)_100%)] shadow-[0_20px_55px_-18px_rgba(10,108,255,0.65)]'
                        : 'bg-[linear-gradient(135deg,rgba(142,216,255,0.18)_0%,rgba(142,216,255,0.05)_100%)] hover:bg-[linear-gradient(135deg,rgba(142,216,255,0.42)_0%,rgba(10,108,255,0.22)_100%)]'
                    }`}
                  >
                    <div
                      className={`relative rounded-[23px] p-3 sm:p-5 min-h-[158px] h-full flex flex-col justify-between gap-3 sm:gap-4 overflow-hidden transition-colors duration-300 ${
                        isActive
                          ? 'bg-[linear-gradient(145deg,rgba(10,48,120,0.9)_0%,rgba(4,12,28,0.94)_100%)]'
                          : 'bg-obsidian/85 hover:bg-midnight-blue/60'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="team-card-beacon"
                          className="absolute inset-x-5 top-0 h-[2px] rounded-full bg-neon-blue shadow-[0_0_14px_rgba(0,184,255,0.95)]"
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}

                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl border flex items-center justify-center font-display font-bold text-xs sm:text-sm shrink-0 transition-all duration-300 ${
                            isActive
                              ? 'bg-electric-blue border-ice-white text-ice-white shadow-[0_0_20px_rgba(0,184,255,0.6)]'
                              : 'bg-void/75 border-rule text-ice-blue'
                          }`}
                        >
                          {member.initials}
                        </span>

                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              isActive ? 'text-neon-blue' : 'text-muted-text'
                            }`}
                          >
                            {member.index}
                          </span>
                            <span className="max-w-[92px] truncate px-1.5 sm:px-2 py-0.5 rounded-full border border-rule bg-void/65 font-mono text-[7px] sm:text-[8px] tracking-[0.08em] sm:tracking-[0.1em] text-muted-text uppercase">
                            {member.department}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-display font-bold uppercase text-base sm:text-lg text-ice-white leading-tight line-clamp-2">
                          {member.name}
                        </h3>
                        {member.handle && (
                          <span
                            className={`block font-mono text-[11px] mt-0.5 truncate ${
                              isActive ? 'text-neon-blue' : 'text-ice-blue/75'
                            }`}
                          >
                            @{member.handle}
                          </span>
                        )}
                        <p
                          className={`text-xs mt-1.5 sm:mt-2 leading-snug line-clamp-2 ${
                            isActive ? 'text-ice-white/90' : 'text-muted-text'
                          }`}
                        >
                          {member.role}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Department Architecture Index Strip */}
            <div className="mt-1 rounded-2xl border border-rule bg-void/65 backdrop-blur-md px-4 py-3 flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.12em] uppercase">
              <span className="text-muted-text mr-1">Pillars:</span>
              {TEAM_MEMBERS.map((m, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={`dept-${m.id}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                      isActive
                        ? 'border-neon-blue bg-electric-blue/25 text-ice-white'
                        : 'border-rule bg-obsidian/70 text-muted-text hover:text-ice-white'
                    }`}
                  >
                    {m.department}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
