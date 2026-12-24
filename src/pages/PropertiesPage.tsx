import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpDown,
  Info,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  PROPERTIES_DATA,
  PROPERTY_CATEGORIES,
  getUniqueRegions,
} from '../data/propertiesData';
import {
  PropertyAvailability,
  PropertyCategory,
  PropertyRecord,
} from '../types/property';
import { PropertyCard } from '../components/marketplace/PropertyCard';
import { PropertyEnquiryModal } from '../components/marketplace/PropertyEnquiryModal';
import { GlassSelect } from '../components/ui/GlassSelect';
import { IndexStamp } from '../components/ui/MotionPrimitives';

type SortOption = 'featured' | 'name-asc' | 'category' | 'reference';

interface PropertiesPageProps {
  onViewProperty: (slug: string) => void;
  onGoHome: () => void;
}

const AVAILABILITY_OPTIONS: PropertyAvailability[] = [
  'Preview / Enquiry Open',
  'Upcoming Concept',
  'Documentation Pending',
  'Unavailable',
];

export const PropertiesPage: React.FC<PropertiesPageProps> = ({
  onViewProperty,
  onGoHome,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'ALL' | PropertyCategory>('ALL');
  const [region, setRegion] = useState('ALL');
  const [availability, setAvailability] = useState<'ALL' | PropertyAvailability>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [enquiryTarget, setEnquiryTarget] = useState<PropertyRecord | null>(null);

  const regions = useMemo(() => getUniqueRegions(PROPERTIES_DATA), []);
  const hasDemoOnly = PROPERTIES_DATA.every((p) => p.isDemoRecord);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PROPERTIES_DATA.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (region !== 'ALL' && p.location.regionLabel !== region) return false;
      if (availability !== 'ALL' && p.availability !== availability) return false;
      if (q.length > 0) {
        const hay = [
          p.name,
          p.category,
          p.referenceCode,
          p.shortDescription,
          p.location.displayLocation,
          p.location.regionLabel,
          p.specs.propertyType,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      if (sortBy === 'reference') return b.referenceCode.localeCompare(a.referenceCode);
      const fa = a.featured ? 1 : 0;
      const fb = b.featured ? 1 : 0;
      if (fb !== fa) return fb - fa;
      return a.referenceCode.localeCompare(b.referenceCode);
    });
  }, [query, category, region, availability, sortBy]);

  const activeFiltersCount =
    (category !== 'ALL' ? 1 : 0) +
    (region !== 'ALL' ? 1 : 0) +
    (availability !== 'ALL' ? 1 : 0) +
    (query.trim().length > 0 ? 1 : 0);

  const showSpotlight =
    activeFiltersCount === 0 && sortBy === 'featured' && filtered.length > 1;
  const spotlightItem = showSpotlight ? filtered[0] : null;
  const gridItems = showSpotlight ? filtered.slice(1) : filtered;

  const resetFilters = () => {
    setQuery('');
    setCategory('ALL');
    setRegion('ALL');
    setAvailability('ALL');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen bg-[#020408] text-ice-white relative overflow-x-clip">
      {/* ─── Marketplace Atmospheric Studio Header ─── */}
      <section className="relative pt-28 sm:pt-32 pb-12 px-5 sm:px-8 lg:px-12 bg-[radial-gradient(ellipse_85%_60%_at_50%_0%,#0C2F73_0%,#051026_48%,#020408_100%)] border-b border-rule overflow-hidden">
        <div
          aria-hidden="true"
          className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 25%, black 20%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 25%, black 20%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-24 w-[820px] h-[380px] rounded-full bg-[radial-gradient(ellipse,rgba(10,108,255,0.28)_0%,transparent_70%)] blur-3xl"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-rule bg-void/70 hover:border-neon-blue hover:bg-electric-blue/15 font-mono text-[10.5px] tracking-[0.14em] text-ice-blue hover:text-ice-white uppercase transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neon-blue" />
              <span>Back to Overview</span>
            </button>
          </div>

          <IndexStamp
            label="VEST Property Marketplace"
            right={`${PROPERTIES_DATA.length} LISTED RECORDS · ENQUIRY ENABLED`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-bold uppercase text-[clamp(2.4rem,5.4vw,4.7rem)] leading-[0.94] tracking-[-0.03em] text-ice-white"
              >
                Explore Real Estate.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-ice-white via-neon-blue to-electric-blue">
                  Discover New Possibilities.
                </span>
              </motion.h1>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="lg:col-span-4 flex flex-col gap-3"
            >
              <p className="text-sm sm:text-base text-ice-white/80 leading-relaxed">
                Explore property opportunities through the VEST ecosystem. Discover featured
                properties, learn about ownership opportunities, and connect with the team to
                find out more.
              </p>
              <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
                VEST is building a bridge between real-world property ownership and blockchain
                technology, creating new possibilities for digital property representation and
                participation.
              </p>
            </motion.div>
          </div>

          {hasDemoOnly && (
            <div className="mt-8 rounded-2xl border border-ice-blue/25 bg-void/70 backdrop-blur-md px-4 sm:px-5 py-3.5 flex items-start gap-3">
              <Info className="w-4 h-4 text-neon-blue shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-ice-blue/85 leading-relaxed">
                <span className="font-medium text-ice-white">Illustrative Preview Records:</span>{' '}
                Live verified property inventory has not been published yet. The records below
                demonstrate the complete marketplace architecture, dynamic detail pages, and
                enquiry workflow without representing verified investment offerings, prices, or
                yields.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Filter Console & Monumental Discovery Stage ─── */}
      <section className="relative px-5 sm:px-8 lg:px-12 py-12 sm:py-16 pb-28 max-w-[1440px] mx-auto">
        {/* Elevated Double-Beveled Filter Console (zero native OS select popups!) */}
        <div className="relative z-30 rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.42)_0%,rgba(142,216,255,0.08)_50%,rgba(10,108,255,0.32)_100%)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.88)] mb-10">
          <div className="rounded-[27px] bg-[linear-gradient(160deg,#071A3F_0%,#030916_62%,#02050B_100%)] p-4 sm:p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Glowing Search Input */}
              <label className="md:col-span-5 relative flex items-center rounded-2xl border border-rule bg-obsidian/90 px-4 focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)] transition-all">
                <Search className="w-4 h-4 text-neon-blue shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, category, region, or reference..."
                  aria-label="Search properties"
                  className="w-full bg-transparent pl-3 py-3 text-sm text-ice-white placeholder-muted-text/60 focus:outline-none"
                />
              </label>

              {/* Custom Glass Dropdowns */}
              <div className="md:col-span-3">
                <GlassSelect
                  ariaLabel="Filter by region"
                  value={region}
                  onChange={setRegion}
                  leadingIcon={<MapPin className="w-4 h-4" />}
                  options={[
                    { value: 'ALL', label: 'All Regions' },
                    ...regions.map((r) => ({ value: r, label: r })),
                  ]}
                />
              </div>

              <div className="md:col-span-2">
                <GlassSelect
                  ariaLabel="Filter by availability"
                  value={availability}
                  onChange={(v) => setAvailability(v as 'ALL' | PropertyAvailability)}
                  leadingIcon={<ShieldCheck className="w-4 h-4" />}
                  options={[
                    { value: 'ALL', label: 'All Statuses' },
                    ...AVAILABILITY_OPTIONS.map((opt) => ({ value: opt, label: opt })),
                  ]}
                />
              </div>

              <div className="md:col-span-2">
                <GlassSelect
                  ariaLabel="Sort properties"
                  value={sortBy}
                  onChange={(v) => setSortBy(v as SortOption)}
                  leadingIcon={<ArrowUpDown className="w-4 h-4" />}
                  options={[
                    { value: 'featured', label: 'Featured' },
                    { value: 'name-asc', label: 'Name A–Z' },
                    { value: 'category', label: 'Category' },
                    { value: 'reference', label: 'Reference' },
                  ]}
                />
              </div>
            </div>

            {/* Category Pill Strip + Live Result Readout */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-4 border-t border-rule">
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Filter by property category"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'ALL'}
                  onClick={() => setCategory('ALL')}
                  className={`relative px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    category === 'ALL'
                      ? 'text-void font-semibold'
                      : 'border border-rule bg-void/65 text-ice-blue/80 hover:border-rule-strong hover:text-ice-white'
                  }`}
                >
                  {category === 'ALL' && (
                    <motion.span
                      layoutId="prop-cat-pill"
                      className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_18px_rgba(0,184,255,0.6)]"
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <span className="relative z-10">All</span>
                </button>

                {PROPERTY_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(cat)}
                      className={`relative px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'text-void font-semibold'
                          : 'border border-rule bg-void/65 text-ice-blue/80 hover:border-rule-strong hover:text-ice-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="prop-cat-pill"
                          className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_18px_rgba(0,184,255,0.6)]"
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.14em] uppercase shrink-0">
                <span className="inline-flex items-center gap-1.5 text-muted-text tabular-nums">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-neon-blue" />
                  Showing <strong className="text-ice-white">{filtered.length}</strong> of{' '}
                  {PROPERTIES_DATA.length}
                </span>

                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neon-blue/50 bg-electric-blue/15 text-ice-blue hover:bg-electric-blue/25 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset ({activeFiltersCount})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Featured Wide Spotlight + 2/3-Column Card Matrix OR Empty State */}
        {filtered.length > 0 ? (
          <div className="relative z-10 flex flex-col gap-6">
            {spotlightItem && (
              <PropertyCard
                property={spotlightItem}
                featuredWide
                onView={onViewProperty}
                onEnquire={setEnquiryTarget}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridItems.map((property, idx) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  index={idx}
                  onView={onViewProperty}
                  onEnquire={setEnquiryTarget}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-rule bg-[linear-gradient(155deg,#071633_0%,#02050B_100%)] p-12 sm:p-16 text-center flex flex-col items-center gap-4">
            <Search className="w-8 h-8 text-neon-blue/70" />
            <h2 className="font-display font-bold text-2xl text-ice-white">
              No Matching Properties Found
            </h2>
            <p className="text-sm text-muted-text max-w-md leading-relaxed">
              No records match your current search or filter combination. Try clearing a
              filter to view all available marketplace entries.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase hover:brightness-110 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          </div>
        )}

        {/* Future Portfolio Note */}
        <div className="mt-14 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.28)_0%,rgba(142,216,255,0.06)_50%,rgba(10,108,255,0.22)_100%)]">
          <div className="rounded-[23px] bg-void/85 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                Public Discovery Access
              </span>
              <p className="text-sm text-muted-text max-w-2xl leading-relaxed">
                No sign-in is required to browse properties or send an enquiry. Saved properties
                and verified portfolio tracking are reserved for future platform phases.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoHome}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-rule-strong hover:border-neon-blue bg-obsidian px-5 py-2.5 font-mono text-[10.5px] tracking-[0.14em] text-ice-white uppercase transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neon-blue" />
              VEST Overview
            </button>
          </div>
        </div>
      </section>

      <PropertyEnquiryModal
        property={enquiryTarget}
        onClose={() => setEnquiryTarget(null)}
      />
    </div>
  );
};
