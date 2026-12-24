import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { MARKETPLACE_CONCEPTS, MarketplaceConcept } from '../../data/vestData';

gsap.registerPlugin(ScrollTrigger);

const CONCEPT_SLUG_MAP: Record<string, string> = {
  'cliffside-pavilion': 'cliffside-cantilever-pavilion',
  'sky-terrace-tower': 'modular-sky-terrace-tower',
  'water-sanctuary': 'reflective-water-sanctuary',
};

interface ConceptPlateProps {
  concept: MarketplaceConcept;
  index: number;
  variant: 'cinema' | 'vertical' | 'panoramic';
  onViewProperty?: (slug: string) => void;
}

const ConceptPlate: React.FC<ConceptPlateProps> = ({ concept, index, variant, onViewProperty }) => {
  const [inspectMode, setInspectMode] = useState<'render' | 'schema'>('render');
  const num = `0${index + 1}`;
  const isInspecting = inspectMode === 'schema';
  const targetSlug = CONCEPT_SLUG_MAP[concept.id] ?? concept.id;

  const widthClass =
    variant === 'cinema'
      ? 'w-[90vw] sm:w-[680px] lg:w-[68vw]'
      : variant === 'vertical'
      ? 'w-[88vw] sm:w-[560px] lg:w-[52vw]'
      : 'w-[90vw] sm:w-[660px] lg:w-[66vw]';

  return (
    <article
      data-gallery-plate
      className={`group snap-start shrink-0 ${widthClass} min-h-[440px] sm:min-h-[480px] lg:min-h-0 h-full rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.48)_0%,rgba(0,184,255,0.18)_42%,rgba(10,108,255,0.28)_100%)] shadow-[0_36px_100px_-28px_rgba(0,0,0,0.9)] transition-shadow duration-500 hover:shadow-[0_36px_110px_-20px_rgba(10,108,255,0.4)]`}
    >
    <div
      className="relative w-full h-full rounded-[27px] overflow-hidden bg-obsidian flex flex-col justify-between"
    >
        {/* Full-Bleed Vivid Architectural Render with subtle parallax shift */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            data-parallax-img
            src={concept.image}
            alt={concept.alt}
            loading="lazy"
            className={`w-full h-full object-cover scale-[1.08] transition-all duration-700 will-change-transform ${
              isInspecting
                ? 'saturate-[0.28] brightness-[0.3] blur-[3px] scale-[1.12]'
                : 'saturate-[0.95] contrast-[1.08] brightness-[0.82] group-hover:saturate-[1.12] group-hover:brightness-[0.9]'
            }`}
          />
          {/* Rich directional atmospheric gradients tailored per plate variant */}
          <div
            aria-hidden="true"
            className={
              variant === 'vertical'
                ? 'absolute inset-0 bg-[linear-gradient(180deg,rgba(2,5,12,0.72)_0%,rgba(2,5,12,0.14)_38%,rgba(2,5,12,0.92)_92%)]'
                : variant === 'panoramic'
                ? 'absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(10,108,255,0.14)_0%,rgba(2,5,12,0.88)_86%)]'
                : 'absolute inset-0 bg-[linear-gradient(115deg,rgba(2,5,12,0.86)_0%,rgba(2,5,12,0.22)_48%,rgba(2,5,12,0.78)_100%)]'
            }
          />
          {/* Subtle fine inner glass rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[8px] rounded-[20px] border border-ice-white/15"
          />
        </div>

        {/* Optical corner reticles */}
        <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 w-5 h-5 border-t border-l border-neon-blue/55 rounded-tl-md z-10" />
        <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 w-5 h-5 border-t border-r border-neon-blue/55 rounded-tr-md z-10" />

        {/* TOP BAR: Concept Badge + Interactive Render / Schema Toggle */}
        <div className="relative z-20 shrink-0 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex px-3 py-1.5 rounded-full bg-void/65 backdrop-blur-md border border-rule font-mono text-[9.5px] tracking-[0.14em] text-ice-blue uppercase">
              {concept.elevation}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setInspectMode((m) => (m === 'render' ? 'schema' : 'render'))}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full backdrop-blur-md border font-mono text-[10px] tracking-[0.14em] uppercase transition-all cursor-pointer ${
              isInspecting
                ? 'bg-neon-blue border-ice-white text-void font-semibold shadow-[0_0_24px_rgba(0,184,255,0.6)]'
                : 'bg-void/75 border-rule-strong text-ice-white hover:bg-electric-blue/30'
            }`}
          >
            {isInspecting ? <Eye className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5 text-neon-blue" />}
            <span>{isInspecting ? 'View Render' : 'Inspect Slots'}</span>
          </button>
        </div>

        {/* CENTER: Non-flowing Background Numeral OR Interactive Metadata Slot Blueprint */}
        {!isInspecting && (
          <div
            aria-hidden="true"
            className={`pointer-events-none select-none font-mono font-medium tabular-nums leading-none tracking-[-0.04em] z-10 absolute ${
              variant === 'vertical'
                ? 'right-6 top-20 text-[68px] sm:text-[96px] text-stroke-blue opacity-50'
                : variant === 'panoramic'
                ? 'left-1/2 -translate-x-1/2 top-16 sm:top-20 text-[76px] sm:text-[112px] text-ice-white/10'
                : 'right-7 top-16 sm:top-20 text-[72px] sm:text-[104px] text-stroke-blue opacity-45'
            }`}
          >
            {num}
          </div>
        )}

        <div className={`relative z-20 flex-1 min-h-0 flex items-center justify-center px-5 sm:px-8 ${isInspecting ? 'py-2 overflow-y-auto no-scrollbar' : 'pointer-events-none'}`}>
          {isInspecting && (
            <div className="w-full max-w-xl rounded-2xl border border-neon-blue/50 bg-void/85 backdrop-blur-xl p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-rule pb-2.5 mb-3 font-mono text-[10px] tracking-[0.16em] uppercase">
                <span className="text-neon-blue">Conceptual Asset Schema // {num}</span>
                <span className="text-muted-text">Preview Only</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                {[
                  { k: 'Ownership Layer', v: concept.ownershipState },
                  { k: 'Offering Status', v: 'NO LIVE LISTING' },
                  { k: 'Document Reference', v: 'DEED HASH · SLOT' },
                  { k: 'Digital Twin View', v: 'METADATA · PREVIEW' },
                ].map((row) => (
                  <div
                    key={row.k}
                    className="rounded-xl border border-rule bg-obsidian/80 px-3.5 py-2.5"
                  >
                    <span className="block font-mono text-[8.5px] tracking-[0.14em] text-muted-text uppercase">
                      {row.k}
                    </span>
                    <span className="block font-mono text-[11px] text-ice-white mt-0.5 tracking-[0.06em]">
                      {row.v}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {concept.specs.map((spec) => (
                  <span
                    key={spec}
                    className="px-2.5 py-1 rounded-full bg-electric-blue/15 border border-rule-strong font-mono text-[9px] tracking-[0.12em] text-ice-blue uppercase"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM: Always-Visible Floating Frosted Architectural Dossier Deck */}
        <div className="relative z-20 shrink-0 p-4 sm:p-5">
          <div
            className={`rounded-2xl border border-ice-white/15 bg-[linear-gradient(135deg,rgba(2,6,14,0.88)_0%,rgba(6,19,44,0.82)_100%)] backdrop-blur-xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] ${
              variant === 'panoramic'
                ? 'max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4'
                : 'flex flex-col gap-3'
            }`}
          >
            <div className={variant === 'panoramic' ? 'max-w-md' : ''}>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] text-neon-blue uppercase mb-1">
                <span>{concept.category}</span>
              </div>
              <h3 className="font-display font-bold uppercase text-xl sm:text-2xl lg:text-[26px] leading-[1.04] tracking-[-0.02em] text-ice-white">
                {concept.title}
              </h3>
              <p className="text-xs sm:text-sm text-ice-white/80 leading-relaxed mt-1.5">
                {concept.description}
              </p>
            </div>

            <div
              className={`flex flex-wrap items-center gap-2 pt-2.5 border-t border-rule ${
                variant === 'panoramic' ? 'sm:border-t-0 sm:pt-0 sm:border-l sm:pl-5 sm:flex-col sm:items-end shrink-0' : 'justify-between'
              }`}
            >
              <div className="flex flex-wrap gap-1.5">
                {concept.specs.slice(0, 2).map((spec) => (
                  <span
                    key={spec}
                    className="px-2.5 py-1 rounded-full bg-void/70 border border-rule font-mono text-[9px] tracking-[0.1em] text-ice-blue uppercase"
                  >
                    {spec}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-neon-blue uppercase">
                <ShieldAlert className="w-3 h-3" />
                {concept.ownershipState} · NO OFFERING
              </span>
              {onViewProperty && (
                <button
                  type="button"
                  onClick={() => onViewProperty(targetSlug)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-3.5 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.12em] text-void uppercase hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>View Property</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export const MarketplaceHorizontalSection: React.FC<{
  reducedMotion: boolean;
  onOpenMarketplace?: () => void;
  onViewProperty?: (slug: string) => void;
}> = ({ reducedMotion, onOpenMarketplace, onViewProperty }) => {
  const wrapRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const TOTAL_PLATES = MARKETPLACE_CONCEPTS.length + 2; // intro + 3 concepts + portal

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const track = trackRef.current!;
      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: () => `+=${getDist()}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            stRef.current = self;
            if (progressRef.current) {
              progressRef.current.style.width = `${self.progress * 100}%`;
            }
            const idx = Math.min(
              TOTAL_PLATES - 1,
              Math.floor(self.progress * TOTAL_PLATES)
            );
            setActiveSlide((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      // Subtle inner horizontal image parallax gliding through each architectural frame
      const parallaxImgs = track.querySelectorAll<HTMLElement>('[data-parallax-img]');
      parallaxImgs.forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img,
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      return () => {
        stRef.current = null;
        tween.kill();
      };
    });

    mm.add('(max-width: 1023px)', () => {
      const track = trackRef.current!;
      const getDist = () => Math.max(0, track.scrollWidth - track.clientWidth);
      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: () => `+=${Math.max(getDist(), (TOTAL_PLATES - 1) * 260)}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            stRef.current = self;
            if (progressRef.current) progressRef.current.style.width = `${self.progress * 100}%`;
            const idx = Math.min(TOTAL_PLATES - 1, Math.floor(self.progress * TOTAL_PLATES));
            setActiveSlide((prev) => (prev === idx ? prev : idx));
          },
        },
      });
      return () => {
        stRef.current = null;
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reducedMotion, TOTAL_PLATES]);

  const jumpToPlate = (plateIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (isDesktop && stRef.current) {
      const st = stRef.current;
      const frac = Math.min(1, Math.max(0, plateIdx / (TOTAL_PLATES - 1)));
      const y = st.start + (st.end - st.start) * frac;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      const plates = track.querySelectorAll<HTMLElement>('[data-gallery-plate]');
      plates[plateIdx]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
    setActiveSlide(plateIdx);
  };

  return (
    <section
      ref={wrapRef}
      id="marketplace"
      className="relative z-20 py-20 lg:py-0 lg:h-[100svh] flex flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_80%_55%_at_25%_18%,#0B275E_0%,#040A19_48%,#020408_100%)] border-y border-rule"
    >
      {/* Ambient sapphire atmospheric glow (opaque section hides global WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-[10%] w-[640px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,transparent_70%)] blur-3xl"
      />
      <div className="cadastre-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />

      {/* Top Exhibition Strip */}
      <div className="relative z-20 w-full px-5 sm:px-8 lg:px-12 pt-16 lg:pt-20 pb-3 flex flex-wrap items-center justify-between gap-4 border-b border-rule">
        <div className="flex items-center gap-3.5">
          <span className="font-mono text-[11px] text-ice-white tracking-[0.2em] uppercase">
            Marketplace
          </span>
          <span className="hidden md:inline-flex font-mono text-[10px] tracking-[0.16em] text-ice-blue/80 tabular-nums border-l border-rule pl-3.5">
            0{activeSlide + 1} / 0{TOTAL_PLATES}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenMarketplace && (
            <button
              type="button"
              onClick={onOpenMarketplace}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-4 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-void uppercase hover:brightness-110 transition-all cursor-pointer"
            >
              <span>Open Marketplace</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Asymmetric Horizontal Architectural Exhibition Track */}
      <div
        ref={trackRef}
        className="relative z-10 flex h-[62svh] min-h-[440px] items-stretch gap-6 px-5 sm:px-8 lg:px-12 py-4 overflow-visible lg:overflow-visible no-scrollbar will-change-transform flex-none lg:h-auto lg:min-h-0 lg:flex-1"
      >
        {/* Opening Monumental Editorial Manifesto Plate */}
        <article
          data-gallery-plate
          className="snap-start shrink-0 w-[88vw] sm:w-[480px] lg:w-[42vw] min-h-[440px] sm:min-h-[480px] lg:min-h-0 h-full rounded-[28px] border border-rule px-6 sm:px-10 py-7 sm:py-9 flex flex-col justify-between bg-[linear-gradient(155deg,rgba(8,24,58,0.65)_0%,rgba(2,5,12,0.92)_68%)] relative overflow-hidden"
        >
          <div className="cadastre-grid absolute inset-0 opacity-25 pointer-events-none" aria-hidden="true" />
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
            <span className="text-neon-blue">Gallery 01 — 03</span>
            <span className="text-muted-text">Scroll Horizontally →</span>
          </div>

          <div className="relative z-10">
            <h2 className="font-display font-bold uppercase text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.92] tracking-[-0.03em] text-ice-white">
              ASSET
              <br />
              <span className="text-stroke-blue">ARCHIVE.</span>
            </h2>
            <p className="text-sm sm:text-base text-muted-text max-w-sm leading-relaxed mt-5">
              A conceptual preview demonstrating how tokenized real estate documentation,
              spatial context, and ownership layers are framed inside VEST. No live
              inventory, prices, or yields are shown.
            </p>
          </div>

          {/* Interactive Quick-Jump Exhibition Index */}
          <div className="relative z-10 grid grid-cols-3 gap-2.5 pt-4 border-t border-rule">
            {MARKETPLACE_CONCEPTS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => jumpToPlate(idx + 1)}
                className="group text-left rounded-2xl border border-rule bg-void/65 hover:border-neon-blue/65 p-2 transition-all cursor-pointer"
              >
                <div className="h-12 rounded-xl overflow-hidden mb-2 border border-rule">
                  <img
                    src={c.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-full h-full object-cover saturate-[0.7] group-hover:saturate-[1.1] group-hover:scale-105 transition-all duration-300"
                  />
                </div>
                <span className="block font-mono text-[8.5px] tracking-[0.14em] text-neon-blue uppercase">
                  0{idx + 1}
                </span>
                <span className="block font-display font-bold text-[10.5px] text-ice-white truncate">
                  {c.elevation.split('//')[1]?.trim() || 'CONCEPT'}
                </span>
              </button>
            ))}
          </div>
        </article>

        {/* Three Distinctly Composed Exhibition Plates */}
        <ConceptPlate concept={MARKETPLACE_CONCEPTS[0]} index={0} variant="cinema" onViewProperty={onViewProperty} />
        <ConceptPlate concept={MARKETPLACE_CONCEPTS[1]} index={1} variant="vertical" onViewProperty={onViewProperty} />
        <ConceptPlate concept={MARKETPLACE_CONCEPTS[2]} index={2} variant="panoramic" onViewProperty={onViewProperty} />

        {/* Closing Architectural Transition Portal into [06] Tokenomics */}
        <article
          data-gallery-plate
          className="snap-start shrink-0 w-[84vw] sm:w-[420px] lg:w-[34vw] min-h-[420px] lg:min-h-0 h-full rounded-[28px] p-[1px] bg-[linear-gradient(145deg,rgba(0,184,255,0.55)_0%,rgba(10,108,255,0.22)_50%,rgba(142,216,255,0.18)_100%)] shadow-[0_30px_90px_-24px_rgba(10,108,255,0.45)]"
        >
          <div className="relative w-full h-full rounded-[27px] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#0D3582_0%,#05122B_54%,#02050C_100%)] p-8 sm:p-10 flex flex-col justify-between">
            {/* Subtle orbital portal rings */}
            <div aria-hidden="true" className="pointer-events-none absolute right-[-18%] top-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full border border-neon-blue/25" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[-8%] top-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full border border-dashed border-ice-blue/25" />

            <span className="relative z-10 font-mono text-[10px] tracking-[0.2em] text-neon-blue uppercase">
              End of Archive · Next Chapter
            </span>

            <div className="relative z-10">
              <span className="font-mono text-[11px] tracking-[0.18em] text-ice-blue uppercase">
                Supply Architecture
              </span>
              <h3 className="font-display font-bold uppercase text-3xl sm:text-4xl leading-[0.94] tracking-[-0.025em] text-ice-white mt-2">
                TOKEN
                <br />
                <span className="text-stroke-blue">ENGINE.</span>
              </h3>
              <p className="text-sm text-ice-white/75 leading-relaxed mt-4 max-w-xs">
                Inspect the documented 1,000,000,000 $VEST allocation and release schedules.
              </p>
            </div>

            <a
              href="#tokenomics"
              className="relative z-10 inline-flex items-center justify-between gap-4 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_28px_rgba(10,108,255,0.5)] hover:brightness-110 transition-all"
            >
              <span>Enter Tokenomics</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </article>
      </div>

      {/* Bottom Precision Progress Console (clears floating bottom orbital dock) */}
      <div className="relative z-20 px-5 sm:px-8 lg:px-12 pb-5 lg:pb-16 flex flex-col gap-2.5">
        <div className="hidden lg:flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase">
          <div className="flex items-center gap-2">
            {['Manifesto', '01 Coastal', '02 Vertical', '03 Horizon', 'Next'].map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => jumpToPlate(i)}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                  activeSlide === i
                    ? 'border-neon-blue/70 bg-electric-blue/25 text-ice-white'
                    : 'border-rule bg-void/50 text-muted-text hover:text-ice-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-ice-blue">
            Scroll to glide <ArrowRight className="w-3.5 h-3.5 text-neon-blue" />
          </span>
        </div>

        <div className="hidden lg:block w-full h-[2px] rounded-full bg-rule overflow-hidden">
          <div
            ref={progressRef}
            className="h-full bg-gradient-to-r from-electric-blue via-neon-blue to-ice-white shadow-[0_0_12px_rgba(0,184,255,0.85)] w-0"
          />
        </div>
      </div>
    </section>
  );
};
