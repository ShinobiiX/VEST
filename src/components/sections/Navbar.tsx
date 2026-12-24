import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, ArrowUpRight, ChevronUp, Command, X } from 'lucide-react';

interface ChapterItem {
  id: string;
  num: string;
  short: string;
  title: string;
  subtitle: string;
  href: string;
  inDock?: boolean;
}

const CHAPTERS: ChapterItem[] = [
  { id: 'hero', num: '00', short: 'Home', title: 'Protocol Overview', subtitle: 'Land verified on Layer 1', href: '#hero' },
  { id: 'problem', num: '01', short: 'Problem', title: 'Broken Registries', subtitle: 'Legacy real estate friction', href: '#problem' },
  { id: 'vision', num: '02', short: 'Vision', title: 'VEST Solution', subtitle: 'Off-chain deed to on-chain asset', href: '#vision', inDock: true },
  { id: 'chamber', num: '03', short: 'Proof', title: 'Proof of Ownership', subtitle: 'Five-strata verification vault', href: '#chamber', inDock: true },
  { id: 'ecosystem', num: '04', short: 'Ecosystem', title: 'Seven Protocol Plates', subtitle: '$VEST, NFTs, Wallet & Card', href: '#ecosystem', inDock: true },
  { id: 'marketplace', num: '05', short: 'Market', title: 'Asset Archive', subtitle: 'Conceptual marketplace exhibition', href: '#marketplace', inDock: true },
  { id: 'tokenomics', num: '06', short: 'Tokens', title: '$VEST Engine', subtitle: '1B supply & vesting schedule', href: '#tokenomics', inDock: true },
  { id: 'roadmap', num: '07', short: 'Roadmap', title: 'Build Sequence', subtitle: 'Q4 2025 through Q4 2027', href: '#roadmap', inDock: true },
  { id: 'team', num: '08', short: 'Team', title: 'Core Architects', subtitle: 'Seven documented contributors', href: '#team', inDock: true },
  { id: 'faq', num: '09', short: 'FAQ', title: 'Protocol Clarity', subtitle: 'Verified documentation answers', href: '#faq' },
  { id: 'contact', num: '10', short: 'Contact', title: 'Direct Inquiry', subtitle: 'Connect with Vinci\'s Estate', href: '#contact' },
];

const DOCK_CHAPTERS = CHAPTERS.filter((c) => c.inDock);

interface NavbarProps {
  onNavigate: (href: string) => void;
  currentPage?: 'home' | 'properties' | 'property-detail';
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage = 'home' }) => {
  const [active, setActive] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredChapter, setHoveredChapter] = useState<string>('vision');
  const [pct, setPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileDockOpen, setMobileDockOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
      setPct(Math.round(p * 100));

      let cur = 'hero';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.36) {
          cur = ch.id;
        }
      }
      setActive(cur);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      setHoveredChapter(active);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen, active]);

  const jump = (href: string) => {
    setMenuOpen(false);
    setMobileDockOpen(false);
    onNavigate(href);
  };

  const currentChapter = CHAPTERS.find((c) => c.id === active) ?? CHAPTERS[0];
  const previewChapter = CHAPTERS.find((c) => c.id === hoveredChapter) ?? currentChapter;
  const ringRadius = 12;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (pct / 100) * ringCirc;

  return (
    <>
      {/* TOP FLOATING SPLIT HUD ISLANDS (Unconventional non-full-width bar!) */}
      <header className="fixed top-4 sm:top-5 inset-x-0 z-50 px-4 sm:px-6 lg:px-8 pointer-events-none flex items-center justify-between gap-3">
        {/* Left Island: Brand Monogram + Live Morphing Chapter Telemetry */}
        <div
          className={`pointer-events-auto flex items-center gap-2 sm:gap-3 p-1.5 pr-3 sm:pr-4 rounded-2xl border backdrop-blur-2xl transition-all duration-300 ${
            scrolled
              ? 'bg-void/82 border-rule-strong/45 shadow-[0_14px_42px_-12px_rgba(0,0,0,0.85),0_0_28px_-14px_rgba(10,108,255,0.45)]'
              : 'bg-void/52 border-rule shadow-[0_8px_28px_-10px_rgba(0,0,0,0.65)]'
          }`}
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              jump('#hero');
            }}
            className="flex items-center justify-center px-1.5 sm:px-2.5 py-1 rounded-xl transition-colors"
            aria-label="VEST Home"
          >
            <img src="/assets/VEST%20Logo%20trans.png" alt="VEST" className="h-8 sm:h-12 w-auto max-w-[72px] sm:max-w-none object-contain" />
          </a>

          <div className="h-5 w-px bg-rule hidden sm:block" aria-hidden="true" />

          {/* Live active section badge */}
          <div className="hidden sm:flex items-center gap-2 min-w-[126px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={currentChapter.id}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="font-mono text-[10px] tracking-[0.14em] text-ice-white/90 uppercase whitespace-nowrap"
              >
                {currentChapter.short}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Island: Quick Inquire CTA + Command Index Trigger */}
        <div
          className={`pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-2xl border backdrop-blur-2xl transition-all duration-300 ${
            scrolled
              ? 'bg-void/82 border-rule-strong/45 shadow-[0_14px_42px_-12px_rgba(0,0,0,0.85),0_0_28px_-14px_rgba(10,108,255,0.45)]'
              : 'bg-void/52 border-rule shadow-[0_8px_28px_-10px_rgba(0,0,0,0.65)]'
          }`}
        >
          <a
            href="/properties"
            onClick={(e) => {
              e.preventDefault();
              jump('/properties');
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-[11px] tracking-[0.14em] uppercase transition-all ${
              currentPage === 'properties' || currentPage === 'property-detail'
                ? 'bg-electric-blue/25 border-neon-blue text-ice-white'
                : 'bg-obsidian/70 text-ice-blue border-rule hover:border-neon-blue hover:bg-electric-blue/20 hover:text-ice-white'
            }`}
          >
            <span>Properties</span>
          </a>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              jump('#contact');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-blue to-neon-blue text-void font-mono text-[11px] font-semibold tracking-[0.14em] uppercase hover:brightness-110 transition-all shadow-[0_0_20px_rgba(0,184,255,0.35)]"
          >
            <span>Inquire</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation index' : 'Open navigation index'}
            aria-expanded={menuOpen}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono text-[11px] tracking-[0.14em] uppercase transition-all ${
              menuOpen
                ? 'bg-ice-white text-void border-ice-white'
                : 'bg-obsidian/70 text-ice-white border-rule hover:border-neon-blue hover:bg-electric-blue/20'
            }`}
          >
            {menuOpen ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <span className="flex flex-col gap-[3px] w-3.5" aria-hidden="true">
                  <span className="h-[1.5px] w-full bg-neon-blue rounded-full" />
                  <span className="h-[1.5px] w-2/3 bg-ice-white rounded-full self-end" />
                </span>
                <span>Index</span>
                <span className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-void/70 border border-rule text-[9px] text-muted-text">
                  <Command className="w-2.5 h-2.5" />K
                </span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* FLOATING BOTTOM-CENTER ORBITAL CHAPTER DOCK (Desktop & Tablet) */}
      {currentPage === 'home' && (
      <nav
        aria-label="Chapter Quick Dock"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 hidden md:flex items-center gap-1 p-1.5 rounded-full bg-void/78 backdrop-blur-2xl border border-rule-strong/40 shadow-[0_20px_56px_-12px_rgba(0,0,0,0.92),0_0_32px_-16px_rgba(10,108,255,0.5)]"
      >
        {DOCK_CHAPTERS.map((ch) => {
          const isActive = active === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jump(ch.href)}
              className={`relative px-3.5 py-2 rounded-full font-mono text-[10px] tracking-[0.12em] uppercase transition-colors duration-200 whitespace-nowrap ${
                isActive ? 'text-ice-white' : 'text-muted-text hover:text-ice-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="dock-active-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-electric-blue/90 to-neon-blue/80 shadow-[0_0_20px_rgba(0,184,255,0.45)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{ch.short}</span>
            </button>
          );
        })}

        <div className="h-5 w-px bg-rule mx-1" aria-hidden="true" />

        {/* Scroll progress ring + Back-to-top button */}
        <button
          type="button"
          onClick={() => jump('#hero')}
          aria-label={`Scroll to top (${pct}% scrolled)`}
          className="relative w-8 h-8 rounded-full flex items-center justify-center hover:bg-electric-blue/20 transition-colors group"
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r={ringRadius} fill="none" stroke="rgba(142,216,255,0.16)" strokeWidth="2" />
            <circle
              cx="16"
              cy="16"
              r={ringRadius}
              fill="none"
              stroke="#00B8FF"
              strokeWidth="2"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <ArrowUp className="w-3.5 h-3.5 text-ice-white group-hover:text-neon-blue transition-colors" />
        </button>
      </nav>
      )}

      {currentPage === 'home' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 md:hidden flex flex-col items-center gap-2">
          <AnimatePresence>
            {mobileDockOpen && (
              <motion.nav
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                aria-label="Chapter Quick Dock"
                className="grid grid-cols-2 gap-1.5 w-[min(92vw,340px)] p-2 rounded-2xl bg-void/95 backdrop-blur-2xl border border-rule-strong/50 shadow-[0_20px_56px_-12px_rgba(0,0,0,0.92)]"
              >
                {DOCK_CHAPTERS.map((ch) => (
                  <button key={ch.id} type="button" onClick={() => jump(ch.href)} className={`px-3 py-3 rounded-xl text-left font-mono text-[10px] tracking-[0.1em] uppercase ${active === ch.id ? 'bg-electric-blue/30 text-ice-white' : 'bg-obsidian/70 text-ice-blue'}`}>
                    <span className="block text-[8px] opacity-60">{ch.num}</span>
                    {ch.short}
                  </button>
                ))}
                <button type="button" onClick={() => jump('#hero')} className="px-3 py-3 rounded-xl bg-obsidian/70 text-ice-blue text-left font-mono text-[10px] tracking-[0.1em] uppercase">Back to top</button>
              </motion.nav>
            )}
          </AnimatePresence>
          <button type="button" aria-expanded={mobileDockOpen} aria-label={mobileDockOpen ? 'Collapse chapter navigation' : 'Expand chapter navigation'} onClick={() => setMobileDockOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-full px-4 py-3 border border-rule-strong/50 bg-void/90 backdrop-blur-2xl shadow-[0_12px_36px_-12px_rgba(0,0,0,0.9)] text-ice-white font-mono text-[10px] tracking-[0.14em] uppercase">
            {mobileDockOpen ? <X className="w-4 h-4 text-neon-blue" /> : <ChevronUp className="w-4 h-4 text-neon-blue" />}
            {active}
          </button>
        </div>
      )}

      {/* FULL-SCREEN ARCHITECTURAL COMMAND INDEX OVERLAY */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-40 bg-void/88 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 pt-24 pb-8 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMenuOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-6xl rounded-3xl border border-rule-strong/50 bg-[linear-gradient(155deg,rgba(7,20,46,0.92)_0%,rgba(2,5,12,0.98)_100%)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95),0_0_80px_-30px_rgba(10,108,255,0.45)]"
            >
              {/* Left: Scrollable Giant Chapter Index */}
              <nav
                aria-label="Full Site Navigation Index"
                className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-1 max-h-[70vh] overflow-y-auto no-scrollbar"
              >
                <div className="px-3 pb-3 mb-2 border-b border-rule flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-muted-text uppercase">
                  <span>Navigation Index</span>
                  <span>{CHAPTERS.length} Chapters</span>
                </div>

                {/* Direct Marketplace Route Button inside Command Index */}
                <button
                  type="button"
                  onClick={() => jump('/properties')}
                  className="mb-2 w-full text-left px-4 py-3.5 rounded-2xl border border-neon-blue/50 bg-[linear-gradient(135deg,rgba(10,108,255,0.28)_0%,rgba(6,20,52,0.85)_100%)] flex items-center justify-between gap-4 hover:brightness-110 transition-all cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-neon-blue">MKT</span>
                    <span className="font-display font-bold uppercase text-lg sm:text-xl tracking-[-0.02em] text-ice-white truncate">
                      Property Marketplace
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-neon-blue shrink-0" />
                </button>

                {CHAPTERS.map((ch, i) => {
                  const isActive = ch.id === active;
                  const isHovered = ch.id === hoveredChapter;
                  return (
                    <motion.button
                      key={ch.id}
                      type="button"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.025, duration: 0.24 }}
                      onMouseEnter={() => setHoveredChapter(ch.id)}
                      onClick={() => jump(ch.href)}
                      className={`group w-full text-left px-4 py-3 sm:py-3.5 rounded-2xl flex items-center justify-between gap-4 transition-all duration-200 ${
                        isHovered
                          ? 'bg-gradient-to-r from-electric-blue/30 via-royal-blue/20 to-transparent border border-neon-blue/40'
                          : 'border border-transparent hover:bg-midnight-blue/35'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span
                          className={`font-display font-bold uppercase text-xl sm:text-2xl tracking-[-0.02em] truncate transition-colors ${
                            isHovered ? 'text-ice-white' : 'text-ice-white/80'
                          }`}
                        >
                          {ch.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-full bg-neon-blue/20 border border-neon-blue/50 font-mono text-[9px] text-neon-blue uppercase">
                            Now
                          </span>
                        )}
                        <ArrowUpRight
                          className={`w-4 h-4 transition-all ${
                            isHovered
                              ? 'text-neon-blue translate-x-0.5 -translate-y-0.5 opacity-100'
                              : 'opacity-25 text-muted-text'
                          }`}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </nav>

              {/* Right: Live Chapter Telemetry Preview */}
              <div className="hidden lg:flex lg:col-span-5 p-8 border-l border-rule flex-col justify-between relative overflow-hidden bg-void/50">
                <div className="cadastre-grid absolute inset-0 opacity-24 pointer-events-none" aria-hidden="true" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(10,108,255,0.28)_0%,transparent_70%)] blur-2xl"
                />

                <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                  <span>Selected Chapter</span>
                  <span>SCROLL {String(pct).padStart(3, '0')}%</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewChapter.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="relative z-10 my-auto flex flex-col gap-3"
                  >
                    <h3 className="font-display font-bold uppercase text-3xl text-ice-white">
                      {previewChapter.title}
                    </h3>
                    <p className="text-sm text-ice-white/75 leading-relaxed">
                      {previewChapter.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="relative z-10 pt-4 border-t border-rule flex items-center justify-between font-mono text-[10px] text-muted-text uppercase tracking-[0.14em]">
                  <span>ESC to dismiss</span>
                  <span className="text-ice-blue">VINCI&apos;S ESTATE</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
