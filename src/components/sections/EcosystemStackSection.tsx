import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Layers, Shield, Wallet, CreditCard } from 'lucide-react';
import { ECOSYSTEM_CHAMBERS, EcosystemChamber } from '../../data/vestData';
import { cadastreState } from '../../utils/scrollState';
import { IndexStamp } from '../ui/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const PLATE_THEMES = [
  'bg-[linear-gradient(135deg,#050b18_0%,#03060d_60%,#081c42_100%)] border-rule-strong',
  'plate-cobalt border-ice-white/45',
  'bg-[linear-gradient(135deg,#071633_0%,#030712_65%,#0a2558_100%)] border-rule-strong',
  'bg-[linear-gradient(135deg,#02050c_0%,#05122b_55%,#0b2f70_100%)] border-neon-blue/65',
  'bg-[linear-gradient(135deg,#081938_0%,#030712_65%,#0c2c66_100%)] border-rule-strong',
  'bg-[linear-gradient(135deg,#040914_0%,#061838_60%,#0b2b66_100%)] border-rule-strong',
  'plate-cobalt border-ice-white/50',
];

const PlateArtifact: React.FC<{ chamber: EcosystemChamber; isBright: boolean }> = ({
  chamber,
  isBright,
}) => {
  switch (chamber.geometryType) {
    case 'card':
      return (
        <div className="w-full max-w-[300px] aspect-[1.586/1] rounded-2xl relative p-5 flex flex-col justify-between bg-[linear-gradient(145deg,#040a17_0%,#0a204a_52%,#02050b_100%)] border border-ice-white/45 shadow-[0_24px_60px_rgba(0,0,0,0.65)] rotate-[-3deg] transition-transform duration-500 hover:rotate-0">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold tracking-[0.2em] text-sm text-ice-white">
              VEST
            </span>
            <CreditCard className="w-4 h-4 text-ice-blue" />
          </div>
          <div className="w-9 h-6 rounded-md border border-ice-blue/50 bg-electric-blue/20" />
          <div className="flex items-end justify-between font-mono">
            <span className="text-[10px] tracking-[0.18em] text-ice-white/80">
              •••• 2027
            </span>
            <span className="text-[9px] tracking-[0.14em] text-neon-blue uppercase">
              Illustrative
            </span>
          </div>
        </div>
      );
    case 'wallet':
      return (
        <div className="w-full max-w-[290px] rounded-2xl bg-void/85 border border-rule-strong p-5 flex flex-col gap-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between border-b border-rule pb-2.5">
            <span className="font-mono text-[10px] tracking-[0.14em] text-neon-blue uppercase flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" />
              VEST Wallet
            </span>
            <span className="font-mono text-[9px] text-muted-text uppercase">Preview</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[9px] text-muted-text uppercase tracking-[0.14em]">
              Asset Balance Slot
            </span>
            <span className="font-display font-bold text-2xl text-ice-white tabular-nums">
              — . — $VEST
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-rule bg-obsidian/80 p-2 font-mono text-[9px] text-ice-blue uppercase">
              Deeds · Slot
            </div>
            <div className="rounded-xl border border-rule bg-obsidian/80 p-2 font-mono text-[9px] text-muted-text uppercase">
              Proof · Plan
            </div>
          </div>
        </div>
      );
    case 'nft':
      return (
        <div className="w-full max-w-[280px] rounded-2xl border border-rule-strong bg-void/85 p-3 flex flex-col gap-3">
          <div className="relative h-28 rounded-xl overflow-hidden border border-rule">
            <img
              src="/assets/vest-proof-strata.jpg"
              alt="Conceptual Property NFT representation"
              loading="lazy"
              className="w-full h-full object-cover saturate-[0.9] brightness-[0.95]"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] px-1">
            <span className="text-ice-white inline-flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-neon-blue" />
              NFT // SPEC-01
            </span>
            <span className="text-neon-blue uppercase">Concept</span>
          </div>
        </div>
      );
    case 'protocol':
      return (
        <div className="w-full max-w-[280px] rounded-2xl border border-neon-blue/50 bg-void/80 p-5 flex flex-col gap-3">
          <Shield className="w-7 h-7 text-neon-blue" />
          <div className="font-mono text-[10px] text-ice-blue uppercase tracking-[0.16em]">
            Cryptographic Attestation
          </div>
          <div className="flex flex-col gap-1.5 pt-2 border-t border-rule">
            {['Title Reference', 'Provenance Chain', 'On-Chain Hash Slot'].map((r) => (
              <div key={r} className="flex items-center justify-between font-mono text-[9px]">
                <span className="text-muted-text">{r}</span>
                <span className="text-neon-blue">PLANNED</span>
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return (
        <div
          className={`font-mono font-medium tabular-nums text-[88px] sm:text-[124px] lg:text-[152px] leading-[0.86] select-none ${
            isBright ? 'text-ice-white/25' : 'text-stroke-blue'
          }`}
        >
          {chamber.index}
        </div>
      );
  }
};

export const EcosystemStackSection: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const wrapRef = useRef<HTMLElement>(null);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const sheets = sheetRefs.current.filter(Boolean) as HTMLDivElement[];
      if (sheets.length < 2) return;

      sheets.forEach((s, i) => {
        gsap.set(s, {
          yPercent: i === 0 ? 0 : 108,
          scale: i === 0 ? 1 : 0.96,
          rotateX: i === 0 ? 0 : 6,
          zIndex: i + 1,
          transformPerspective: 1600,
          transformOrigin: '50% 0%',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: `+=${(sheets.length - 1) * 560}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(sheets.length - 1, Math.round(self.progress * (sheets.length - 1)));
            setActiveIdx(idx);
            cadastreState.activeEcoIndex = idx;
          },
        },
      });

      for (let i = 1; i < sheets.length; i++) {
        const lbl = `sheet-${i}`;
        tl.addLabel(lbl);
        for (let j = 0; j < i; j++) {
          const depth = i - j;
          tl.to(
            sheets[j],
            {
              scale: Math.max(0.84, 1 - depth * 0.045),
              yPercent: -depth * 4,
              rotateX: -Math.min(8, depth * 2.5),
              opacity: Math.max(0.35, 1 - depth * 0.2),
              ease: 'power2.inOut',
              duration: 1,
            },
            lbl
          );
        }
        tl.to(
          sheets[i],
          { yPercent: 0, scale: 1, rotateX: 0, opacity: 1, ease: 'power2.inOut', duration: 1 },
          lbl
        );
      }
    });

    mm.add('(max-width: 1023px)', () => {
      const sheets = sheetRefs.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(sheets, { position: 'absolute', inset: 0, yPercent: 110, scale: 0.97, autoAlpha: 0, zIndex: 1 });
      gsap.set(sheets[0], { yPercent: 0, scale: 1, autoAlpha: 1, zIndex: 2 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: `+=${(sheets.length - 1) * 480}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(sheets.length - 1, Math.round(self.progress * (sheets.length - 1)));
            setActiveIdx(idx);
            cadastreState.activeEcoIndex = idx;
          },
        },
      });
      for (let i = 1; i < sheets.length; i++) {
        tl.to(sheets[i - 1], { yPercent: -8, scale: 0.97, autoAlpha: 0.45, duration: 1, ease: 'power2.inOut' });
        tl.to(sheets[i], { yPercent: 0, scale: 1, autoAlpha: 1, zIndex: i + 2, duration: 1, ease: 'power2.inOut' }, '<');
      }
      return () => tl.kill();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (window.innerWidth >= 1024 || reducedMotion) return;
    const activeSheet = sheetRefs.current[activeIdx];
    if (!activeSheet) return;
    gsap.fromTo(activeSheet, { opacity: 0.65, y: 18, scale: 0.985 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'power2.out', clearProps: 'all',
    });
  }, [activeIdx, reducedMotion]);

  return (
    <section
      ref={wrapRef}
      id="ecosystem"
      className="relative z-20 min-h-screen py-20 lg:py-0 lg:min-h-[100svh] flex flex-col justify-center px-5 sm:px-8 lg:px-12 overflow-x-clip bg-[radial-gradient(ellipse_68%_60%_at_82%_20%,#0C2B68_0%,#050E22_52%,#020408_100%)]"
    >
      <div className="w-full flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-rule pb-4">
          <div>
            <span className="font-mono text-[11px] text-neon-blue tracking-[0.2em] uppercase">
              ECOSYSTEM DOSSIER STACK
            </span>
            <h2 className="font-display font-bold uppercase text-3xl sm:text-5xl tracking-[-0.03em] text-ice-white mt-1">
              Seven Protocol Plates.
            </h2>
          </div>

          <div className="hidden lg:flex items-center gap-3 font-mono text-xs tabular-nums">
            <div className="flex gap-1.5 mr-2">
              {ECOSYSTEM_CHAMBERS.map((c, i) => (
                <span
                  key={c.id}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === activeIdx ? 'w-8 bg-neon-blue' : i < activeIdx ? 'w-3 bg-electric-blue/70' : 'w-2 bg-rule'
                  }`}
                />
              ))}
            </div>
            <span className="text-muted-text">PLATE</span>
            <span className="text-neon-blue text-lg font-medium">
              0{activeIdx + 1} / 0{ECOSYSTEM_CHAMBERS.length}
            </span>
          </div>
        </div>

        {/* Pinned 3D Stacked Architectural Sheets */}
        <div className="relative min-h-[620px] lg:min-h-0 lg:h-[500px] perspective-1800">
          {ECOSYSTEM_CHAMBERS.map((chamber, idx) => {
            const isBright = idx === 1 || idx === 6;
            return (
              <div
                key={chamber.id}
                ref={(el) => {
                  sheetRefs.current[idx] = el;
                }}
                className="absolute inset-0 will-change-transform"
              >
                <article
                  className={`h-full rounded-3xl border draft-crosshair p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch relative overflow-hidden ${PLATE_THEMES[idx]}`}
                >
                  {/* Vertical Index Spine */}
                  <div className="hidden lg:flex lg:col-span-1 border-r border-ice-white/15 pr-4 flex-col justify-between">
                    <span className="writing-vertical font-mono text-[10px] tracking-[0.22em] text-ice-white/65 uppercase">
                      {chamber.category}
                    </span>
                    <span className="font-mono text-xs text-ice-white/65">
                      {chamber.index}
                    </span>
                  </div>

                  {/* Primary Editorial Body */}
                  <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                    <div className="flex flex-col gap-4">
                      <span
                        className={`font-mono text-[11px] tracking-[0.2em] uppercase ${
                          isBright ? 'text-ice-white/90' : 'text-neon-blue'
                        }`}
                      >
                        {chamber.tag}
                      </span>
                      <h3 className="font-display font-bold uppercase text-3xl sm:text-5xl leading-[0.98] tracking-[-0.025em] text-ice-white">
                        {chamber.title}
                      </h3>
                      <p
                        className={`text-sm sm:text-lg leading-relaxed max-w-xl ${
                          isBright ? 'text-ice-white/95' : 'text-ice-white/75'
                        }`}
                      >
                        {chamber.copy}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-ice-white/20">
                      {chamber.highlights.map((h) => (
                        <div key={h} className="flex items-start gap-2 text-xs sm:text-sm text-ice-white/90">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isBright ? 'text-ice-white' : 'text-neon-blue'}`} />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Bespoke Studio Artifact + Metadata */}
                  <div className="lg:col-span-4 flex flex-col justify-between items-start lg:items-end lg:text-right border-t lg:border-t-0 lg:border-l border-ice-white/15 pt-6 lg:pt-0 lg:pl-8 gap-6">
                    <div className="w-full flex lg:justify-end my-auto">
                      <PlateArtifact chamber={chamber} isBright={isBright} />
                    </div>

                    <div className="flex flex-col gap-1 font-mono text-[11px] tracking-[0.12em] uppercase">
                      <span className="text-ice-white">{chamber.meta1}</span>
                      <span className={isBright ? 'text-ice-white/85' : 'text-neon-blue'}>
                        {chamber.meta2}
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        <div className="hidden">
          <span className="font-mono text-[10px] tracking-[0.14em] text-ice-blue uppercase">
            Plate <span className="text-neon-blue">0{activeIdx + 1} / 0{ECOSYSTEM_CHAMBERS.length}</span>
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setActiveIdx((i) => Math.max(0, i - 1))} disabled={activeIdx === 0} aria-label="Previous protocol plate" className="h-10 w-10 rounded-full border border-rule bg-void/70 text-ice-white disabled:opacity-35">←</button>
            <button type="button" onClick={() => setActiveIdx((i) => Math.min(ECOSYSTEM_CHAMBERS.length - 1, i + 1))} disabled={activeIdx === ECOSYSTEM_CHAMBERS.length - 1} aria-label="Next protocol plate" className="h-10 w-10 rounded-full border border-rule bg-void/70 text-ice-white disabled:opacity-35">→</button>
          </div>
        </div>

        <div className="hidden lg:block">
          <IndexStamp num="↓" label="Continue scrolling to step through all 7 plates" />
        </div>
      </div>
    </section>
  );
};
