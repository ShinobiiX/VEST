import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  MapPin,
  Maximize2,
  MessageSquareText,
} from 'lucide-react';
import { PropertyRecord } from '../../types/property';

interface PropertyCardProps {
  property: PropertyRecord;
  index?: number;
  featuredWide?: boolean;
  onView: (slug: string) => void;
  onEnquire: (property: PropertyRecord) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  index = 0,
  featuredWide = false,
  onView,
  onEnquire,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const cover = property.images[0];

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), {
    stiffness: 180,
    damping: 26,
  });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), {
    stiffness: 180,
    damping: 26,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current || e.pointerType !== 'mouse') return;
    const r = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cardRef.current.style.setProperty('--mx', `${px * 100}%`);
    cardRef.current.style.setProperty('--my', `${py * 100}%`);
    mx.set(px - 0.5);
    my.set(py - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const hasBedrooms = typeof property.specs.bedrooms === 'number';
  const hasBathrooms = typeof property.specs.bathrooms === 'number';
  const sizeLabel = property.specs.buildingSize || property.specs.landSize;

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.06, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        rotateX: featuredWide ? 0 : rx,
        rotateY: featuredWide ? 0 : ry,
        transformPerspective: 1100,
      }}
      className="group relative h-full rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.38)_0%,rgba(142,216,255,0.08)_46%,rgba(10,108,255,0.3)_100%)] hover:bg-[linear-gradient(135deg,rgba(244,247,255,0.65)_0%,rgba(0,184,255,0.55)_42%,rgba(10,108,255,0.4)_100%)] shadow-[0_30px_80px_-28px_rgba(0,0,0,0.95)] transition-[background,box-shadow] duration-500 hover:shadow-[0_34px_95px_-22px_rgba(10,108,255,0.42)] flex flex-col will-change-transform"
    >
      <div
        className={`relative flex-1 rounded-[27px] overflow-hidden bg-[linear-gradient(160deg,#071A3F_0%,#030916_58%,#02050B_100%)] ${
          featuredWide
            ? 'grid grid-cols-1 lg:grid-cols-12'
            : 'flex flex-col'
        }`}
      >
        {/* Cursor-tracking sapphire spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"
          style={{
            background:
              'radial-gradient(460px circle at var(--mx, 50%) var(--my, 35%), rgba(0, 184, 255, 0.14), transparent 62%)',
          }}
        />

        {/* Cover Image Stage */}
        <button
          type="button"
          onClick={() => onView(property.slug)}
          className={`relative overflow-hidden text-left focus:outline-none cursor-pointer ${
            featuredWide
              ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] border-b lg:border-b-0 lg:border-r border-rule'
              : 'aspect-[16/10] w-full border-b border-rule'
          }`}
          aria-label={`View ${property.name}`}
        >
          {cover ? (
            <img
              src={cover.url}
              alt={cover.alt}
              loading="lazy"
              className="w-full h-full object-cover saturate-[0.88] contrast-[1.08] brightness-[0.84] transition-all duration-700 group-hover:scale-105 group-hover:saturate-[1.12] group-hover:brightness-[0.94]"
            />
          ) : (
            <div className="w-full h-full bg-midnight-blue/50 cadastre-grid flex items-center justify-center font-mono text-[10px] tracking-[0.16em] text-muted-text uppercase">
              Visual Pending
            </div>
          )}

          {/* Cinematic vignette gradients */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,5,12,0.45)_0%,transparent_38%,rgba(2,5,12,0.92)_100%)]"
          />

          {/* Optical Corner Reticles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 w-4 h-4 border-t border-l border-neon-blue/60 rounded-tl-sm opacity-70 group-hover:opacity-100 transition-opacity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 w-4 h-4 border-t border-r border-neon-blue/60 rounded-tr-sm opacity-70 group-hover:opacity-100 transition-opacity"
          />

          {/* Bottom Image Telemetry Overlay */}
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 z-10 font-mono text-[9.5px] tracking-[0.16em] uppercase">
            <span className="px-2.5 py-1 rounded-full bg-void/75 backdrop-blur-md border border-rule text-neon-blue">
              {property.category}
            </span>
            <span className="text-ice-white/80 tabular-nums">{property.referenceCode}</span>
          </div>
        </button>

        {/* Body Content */}
        <div
          className={`relative z-20 flex flex-col justify-between gap-6 ${
            featuredWide
              ? 'lg:col-span-5 p-6 sm:p-9 lg:p-10'
              : 'flex-1 p-5 sm:p-6'
          }`}
        >
          <div className="flex flex-col gap-3">
            {featuredWide && (
              <span className="font-mono text-[10px] tracking-[0.2em] text-neon-blue uppercase">
                Featured Spotlight · Concept Archive
              </span>
            )}

            <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-ice-blue/80 uppercase">
              <MapPin className="w-3.5 h-3.5 text-neon-blue shrink-0" />
              <span className="truncate">{property.location.displayLocation}</span>
            </div>

            <button
              type="button"
              onClick={() => onView(property.slug)}
              className="text-left focus:outline-none cursor-pointer"
            >
              <h3
                className={`font-display font-bold text-ice-white leading-tight group-hover:text-ice-blue transition-colors ${
                  featuredWide ? 'text-2xl sm:text-4xl tracking-[-0.025em]' : 'text-xl sm:text-[22px]'
                }`}
              >
                {property.name}
              </h3>
            </button>

            <p
              className={`text-muted-text leading-relaxed ${
                featuredWide ? 'text-sm sm:text-base' : 'text-xs sm:text-sm line-clamp-3'
              }`}
            >
              {property.shortDescription}
            </p>

            {/* Highlights Pills on Featured Spotlight */}
            {featuredWide && (
              <div className="flex flex-wrap gap-2 pt-2">
                {property.highlights.map((h) => (
                  <span
                    key={h}
                    className="px-3 py-1 rounded-full border border-rule bg-void/70 font-mono text-[9.5px] tracking-[0.1em] text-ice-blue uppercase"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {/* Adaptive Spec / Status Strip */}
            {hasBedrooms || hasBathrooms || sizeLabel ? (
              <div className="flex flex-wrap items-center gap-4 pt-3.5 border-t border-rule font-mono text-[10.5px] text-ice-white/85">
                {hasBedrooms && (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-neon-blue" />
                    {property.specs.bedrooms} Bed
                  </span>
                )}
                {hasBathrooms && (
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="w-3.5 h-3.5 text-neon-blue" />
                    {property.specs.bathrooms} Bath
                  </span>
                )}
                {sizeLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-neon-blue" />
                    {sizeLabel}
                  </span>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-rule bg-void/65 px-3.5 py-2.5 flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.1em] uppercase">
                <span className="text-muted-text truncate">{property.specs.propertyType}</span>
                <span className="text-neon-blue shrink-0">
                  {property.ownership.tokenizationStatus}
                </span>
              </div>
            )}

            {/* Action Pair */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <button
                type="button"
                onClick={() => onView(property.slug)}
                className="sm:col-span-7 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-4 py-3 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-void uppercase shadow-[0_0_26px_-6px_rgba(0,184,255,0.6)] hover:brightness-110 transition-all cursor-pointer"
              >
                <span>View Property</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onEnquire(property)}
                className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded-full border border-rule-strong bg-void/80 hover:bg-electric-blue/20 hover:border-neon-blue px-3.5 py-3 font-mono text-[10px] tracking-[0.1em] text-ice-white uppercase transition-all cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-neon-blue shrink-0" />
                <span>Inquire</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
