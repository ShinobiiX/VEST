import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import { PropertyImage } from '../../types/property';

interface PropertyGalleryProps {
  images: PropertyImage[];
  propertyName: string;
}

export const PropertyGallery: React.FC<PropertyGalleryProps> = ({
  images,
  propertyName,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = images.length;
  const active = images[activeIdx] ?? images[0];
  const hasMultiple = count > 1;

  const step = (dir: -1 | 1) => {
    if (!hasMultiple) return;
    setActiveIdx((prev) => (prev + dir + count) % count);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  });

  if (!active) {
    return (
      <div className="rounded-[28px] border border-rule bg-obsidian/80 cadastre-grid aspect-[16/9] flex items-center justify-center font-mono text-xs tracking-[0.16em] text-muted-text uppercase">
        Property imagery pending verification
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Main Double-Beveled Stage */}
      <div className="rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.48)_0%,rgba(0,184,255,0.2)_46%,rgba(10,108,255,0.3)_100%)] shadow-[0_32px_95px_-24px_rgba(0,0,0,0.9)]">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-[27px] overflow-hidden bg-obsidian group">
          <AnimatePresence mode="wait">
            <motion.img
              key={active.url}
              src={active.url}
              alt={active.alt}
              initial={{ opacity: 0.25, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25, scale: 0.99 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover"
            />
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-void/25"
          />

          {/* Top Controls */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
            <span className="px-3 py-1 rounded-full bg-void/75 backdrop-blur-md border border-rule font-mono text-[10px] tracking-[0.16em] text-ice-white uppercase tabular-nums">
              {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-void/75 backdrop-blur-md border border-rule-strong hover:border-neon-blue hover:bg-electric-blue/25 font-mono text-[10px] tracking-[0.14em] text-ice-white uppercase transition-colors cursor-pointer"
              aria-label="Expand image fullscreen"
            >
              <Expand className="w-3.5 h-3.5 text-neon-blue" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          </div>

          {/* Navigation Arrows (only if multiple verified images exist) */}
          {hasMultiple && (
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none z-10">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous property image"
                className="pointer-events-auto w-10 h-10 rounded-full bg-void/75 backdrop-blur-md border border-rule-strong hover:bg-electric-blue text-ice-white flex items-center justify-center transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next property image"
                className="pointer-events-auto w-10 h-10 rounded-full bg-void/75 backdrop-blur-md border border-rule-strong hover:bg-electric-blue text-ice-white flex items-center justify-center transition-all cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Caption Bar */}
          {active.caption && (
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <span className="inline-flex px-3.5 py-1.5 rounded-full bg-void/75 backdrop-blur-md border border-rule font-mono text-[10px] tracking-[0.12em] text-ice-blue uppercase">
                {active.caption}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Thumbnail Strip (only shown when > 1 real image exists) */}
      {hasMultiple && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {images.map((img, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={img.url}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`View image ${idx + 1} of ${propertyName}`}
                className={`relative aspect-[16/10] rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border-neon-blue shadow-[0_0_22px_-4px_rgba(0,184,255,0.65)] scale-[1.02]'
                    : 'border-rule opacity-60 hover:opacity-100 hover:border-rule-strong'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox (portaled to document.body to sit above fixed navbar) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setLightboxOpen(false);
                }}
                className="fixed inset-0 z-[95] bg-void/95 backdrop-blur-2xl p-4 sm:p-8 flex flex-col items-center justify-center gap-4"
              >
                <div className="w-full max-w-6xl flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-ice-blue uppercase">
                  <span>
                    {propertyName} · {String(activeIdx + 1).padStart(2, '0')} /{' '}
                    {String(count).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close fullscreen gallery"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-rule-strong bg-obsidian text-ice-white hover:bg-electric-blue/25 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Close</span>
                  </button>
                </div>

                <div className="relative w-full max-w-6xl flex-1 min-h-0 flex items-center justify-center">
                  <img
                    src={active.url}
                    alt={active.alt}
                    className="max-h-[78vh] w-auto max-w-full rounded-3xl border border-rule-strong object-contain shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
                  />
                  {hasMultiple && (
                    <>
                      <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label="Previous image"
                        className="absolute left-2 sm:left-4 w-11 h-11 rounded-full bg-void/85 border border-rule-strong hover:bg-electric-blue text-ice-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label="Next image"
                        className="absolute right-2 sm:right-4 w-11 h-11 rounded-full bg-void/85 border border-rule-strong hover:bg-electric-blue text-ice-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {active.caption && (
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase text-center">
                    {active.caption}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
