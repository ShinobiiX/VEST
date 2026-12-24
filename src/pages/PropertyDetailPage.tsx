import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  Car,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Lock,
  MapPin,
  Maximize2,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import {
  getPropertyBySlug,
  getRelatedProperties,
} from '../data/propertiesData';
import { PropertyRecord } from '../types/property';
import { PropertyGallery } from '../components/marketplace/PropertyGallery';
import { PropertyCard } from '../components/marketplace/PropertyCard';
import { PropertyEnquiryModal } from '../components/marketplace/PropertyEnquiryModal';

interface PropertyDetailPageProps {
  slug: string;
  onBackToMarketplace: () => void;
  onViewProperty: (slug: string) => void;
  onGoHome: () => void;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({
  slug,
  onBackToMarketplace,
  onViewProperty,
  onGoHome,
}) => {
  const [enquiryTarget, setEnquiryTarget] = useState<PropertyRecord | null>(null);

  const property = useMemo(() => getPropertyBySlug(slug), [slug]);
  const related = useMemo(() => getRelatedProperties(slug, 3), [slug]);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#020408] text-ice-white flex items-center justify-center px-5 py-32">
        <div className="max-w-lg w-full rounded-3xl border border-rule-strong bg-[linear-gradient(155deg,#071633_0%,#02050B_100%)] p-10 text-center flex flex-col items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.2em] text-neon-blue uppercase">
            Property Not Found
          </span>
          <h1 className="font-display font-bold text-3xl text-ice-white">
            Listing Unavailable
          </h1>
          <p className="text-sm text-muted-text leading-relaxed">
            The requested property reference could not be located inside the current VEST
            marketplace catalog.
          </p>
          <button
            type="button"
            onClick={onBackToMarketplace}
            className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Properties</span>
          </button>
        </div>
      </div>
    );
  }

  // Adaptive spec list — only render fields that actually contain data
  const specEntries: { label: string; value: string; icon: typeof Building2 }[] = [
    { label: 'Property Type', value: property.specs.propertyType, icon: Building2 },
  ];
  if (typeof property.specs.bedrooms === 'number') {
    specEntries.push({
      label: 'Bedrooms',
      value: String(property.specs.bedrooms),
      icon: BedDouble,
    });
  }
  if (typeof property.specs.bathrooms === 'number') {
    specEntries.push({
      label: 'Bathrooms',
      value: String(property.specs.bathrooms),
      icon: Bath,
    });
  }
  if (property.specs.buildingSize) {
    specEntries.push({
      label: 'Building Size',
      value: property.specs.buildingSize,
      icon: Maximize2,
    });
  }
  if (property.specs.landSize) {
    specEntries.push({
      label: 'Land Size',
      value: property.specs.landSize,
      icon: Maximize2,
    });
  }
  if (property.specs.furnishing) {
    specEntries.push({
      label: 'Furnishing',
      value: property.specs.furnishing,
      icon: Sparkles,
    });
  }
  if (property.specs.parking) {
    specEntries.push({
      label: 'Parking',
      value: property.specs.parking,
      icon: Car,
    });
  }
  if (property.specs.floors) {
    specEntries.push({
      label: 'Floors',
      value: property.specs.floors,
      icon: Layers,
    });
  }
  if (property.specs.zoning) {
    specEntries.push({
      label: 'Zoning',
      value: property.specs.zoning,
      icon: Layers,
    });
  }

  const fin = property.financials;
  const hasVerifiedFinancials =
    Boolean(fin?.isVerified) &&
    Boolean(
      fin?.valuation ||
        fin?.askingPrice ||
        fin?.minimumParticipation ||
        fin?.ownershipPortion ||
        fin?.projectedYield ||
        fin?.estimatedRentalIncome
    );

  return (
    <div className="min-h-screen bg-[#020408] text-ice-white relative overflow-x-clip">
      {/* ─── Top Atmospheric Property Overview Header ─── */}
      <section className="relative pt-28 sm:pt-32 pb-12 px-5 sm:px-8 lg:px-12 bg-[radial-gradient(ellipse_85%_60%_at_25%_0%,#0B2C6E_0%,#051026_48%,#020408_100%)] border-b border-rule overflow-hidden">
        <div
          aria-hidden="true"
          className="cadastre-grid pointer-events-none absolute inset-0 opacity-20"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 70% at 45% 25%, black 20%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 45% 25%, black 20%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-muted-text mb-7"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-ice-white transition-colors cursor-pointer"
            >
              VEST
            </button>
            <span className="text-rule-strong">/</span>
            <button
              type="button"
              onClick={onBackToMarketplace}
              className="hover:text-ice-white transition-colors cursor-pointer"
            >
              Properties
            </button>
            <span className="text-rule-strong">/</span>
            <span className="text-neon-blue truncate max-w-[260px]">{property.name}</span>
          </nav>

          {/* Header Metadata + Primary Action */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full border border-neon-blue/60 bg-electric-blue/20 font-mono text-[9.5px] tracking-[0.14em] text-ice-white uppercase">
                  {property.availability}
                </span>
                <span className="px-3 py-1 rounded-full border border-rule bg-void/75 font-mono text-[9.5px] tracking-[0.14em] text-ice-blue uppercase">
                  {property.category}
                </span>
                <span className="px-3 py-1 rounded-full border border-rule bg-void/75 font-mono text-[9.5px] tracking-[0.14em] text-muted-text tabular-nums uppercase">
                  {property.referenceCode}
                </span>
                {property.isDemoRecord && (
                  <span className="px-3 py-1 rounded-full border border-ice-white/25 bg-void/80 font-mono text-[9.5px] tracking-[0.14em] text-ice-blue uppercase">
                    Sample Demo Record
                  </span>
                )}
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-bold uppercase text-[clamp(2.1rem,4.6vw,3.9rem)] leading-[0.98] tracking-[-0.03em] text-ice-white"
              >
                {property.name}
              </motion.h1>

              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.1em] text-ice-blue uppercase">
                <MapPin className="w-4 h-4 text-neon-blue shrink-0" />
                <span>{property.location.displayLocation}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEnquiryTarget(property)}
              className="shrink-0 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_28px_rgba(0,184,255,0.45)] hover:brightness-110 transition-all cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Request Property Information</span>
            </button>
          </div>

          {/* A. Gallery + Quick Overview Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <PropertyGallery
                images={property.images}
                propertyName={property.name}
              />
            </div>

            {/* Sticky Enquiry & Quick Summary Card */}
            <aside className="lg:col-span-4 rounded-[28px] p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.52)_0%,rgba(0,184,255,0.22)_48%,rgba(10,108,255,0.34)_100%)] shadow-[0_28px_90px_-24px_rgba(0,0,0,0.9)] lg:sticky lg:top-24">
              <div className="rounded-[27px] bg-[linear-gradient(155deg,#071A3E_0%,#030916_58%,#02050B_100%)] p-6 sm:p-7 flex flex-col gap-6">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                    Property Summary
                  </span>
                  <p className="text-sm text-ice-white/85 leading-relaxed mt-2">
                    {property.shortDescription}
                  </p>
                </div>

                {/* Key Status Grid */}
                <div className="rounded-2xl border border-rule bg-void/70 divide-y divide-rule font-mono text-[11px]">
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-muted-text uppercase text-[9.5px]">Reference</span>
                    <span className="text-ice-white tabular-nums">{property.referenceCode}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-muted-text uppercase text-[9.5px]">Category</span>
                    <span className="text-ice-white">{property.category}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-muted-text uppercase text-[9.5px]">Tokenization</span>
                    <span className="text-ice-blue">{property.ownership.tokenizationStatus}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEnquiryTarget(property)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_24px_rgba(0,184,255,0.45)] hover:brightness-110 transition-all cursor-pointer"
                  >
                    <span>Express Interest</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnquiryTarget(property)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-rule-strong bg-void/75 hover:border-neon-blue hover:bg-electric-blue/15 px-5 py-3 font-mono text-[10.5px] tracking-[0.12em] text-ice-white uppercase transition-colors cursor-pointer"
                  >
                    <span>Speak With Our Team</span>
                  </button>
                </div>

                {/* Future-ready note (honest, no fake auth dashboard) */}
                <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.12em] text-muted-text uppercase pt-1 border-t border-rule">
                  <Lock className="w-3.5 h-3.5 text-ice-blue/60 shrink-0" />
                  <span>No sign-in required to enquire</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ─── Detailed Property Dossier Body ─── */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 flex flex-col gap-12">
        {/* B & C: Specifications + About This Property */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* C. About This Property */}
          <div className="lg:col-span-7 rounded-3xl border border-rule bg-[linear-gradient(160deg,#071633_0%,#02050B_100%)] p-6 sm:p-9 flex flex-col gap-5">
            <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
              01 // About This Property
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
              Architectural Overview
            </h2>
            <div className="flex flex-col gap-4">
              {property.description.map((paragraph, i) => (
                <p key={i} className="text-sm sm:text-base text-ice-white/80 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* B. Key Property Information */}
          <div className="lg:col-span-5 rounded-3xl border border-rule bg-[linear-gradient(160deg,#071633_0%,#02050B_100%)] p-6 sm:p-9 flex flex-col gap-5">
            <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
              02 // Key Specifications
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
              Property Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {specEntries.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-rule bg-void/70 p-4 flex items-start gap-3"
                  >
                    <span className="w-8 h-8 rounded-xl bg-electric-blue/15 border border-neon-blue/40 flex items-center justify-center text-neon-blue shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                        {spec.label}
                      </span>
                      <span className="block text-sm font-medium text-ice-white mt-0.5 leading-snug">
                        {spec.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {property.specs.facilities && property.specs.facilities.length > 0 && (
              <div className="pt-3 border-t border-rule">
                <span className="block font-mono text-[9.5px] tracking-[0.14em] text-muted-text uppercase mb-2.5">
                  Notable Facilities
                </span>
                <div className="flex flex-wrap gap-2">
                  {property.specs.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="px-3 py-1 rounded-full bg-electric-blue/15 border border-rule-strong font-mono text-[10px] text-ice-blue"
                    >
                      {fac}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* D & E: Amenities + Ownership & Participation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* D. Features & Amenities */}
          <div className="lg:col-span-5 rounded-3xl border border-rule bg-[linear-gradient(160deg,#071633_0%,#02050B_100%)] p-6 sm:p-9 flex flex-col gap-5">
            <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
              03 // Features &amp; Amenities
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
              Confirmed Attributes
            </h2>
            <ul className="grid grid-cols-1 gap-3 mt-1">
              {property.amenities.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-rule bg-void/65 px-4 py-3.5 flex items-center gap-3 text-sm text-ice-white/90"
                >
                  <CheckCircle2 className="w-4 h-4 text-neon-blue shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* E. Ownership & Participation */}
          <div className="lg:col-span-7 rounded-3xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.44)_0%,rgba(0,184,255,0.18)_48%,rgba(10,108,255,0.3)_100%)]">
            <div className="h-full rounded-[23px] bg-[linear-gradient(155deg,#081D46_0%,#030916_58%,#02050B_100%)] p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
                    04 // Ownership &amp; Participation
                  </span>
                </div>

                <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
                  VEST Ownership Readiness
                </h2>

                {/* 4-Stage Visual Verification Pipeline */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    {
                      step: '01',
                      label: 'Physical Asset',
                      active: true,
                    },
                    {
                      step: '02',
                      label: 'Legal Review',
                      active: property.ownership.verificationStatus !== 'Conceptual Preview',
                    },
                    {
                      step: '03',
                      label: 'Property NFT',
                      active: property.ownership.tokenizationStatus === 'Verified On-Chain',
                    },
                    {
                      step: '04',
                      label: 'On-Chain Record',
                      active: property.ownership.tokenizationStatus === 'Verified On-Chain',
                    },
                  ].map((node) => (
                    <div
                      key={node.step}
                      className={`rounded-2xl border p-3 flex flex-col gap-1.5 ${
                        node.active
                          ? 'border-neon-blue/65 bg-electric-blue/15'
                          : 'border-rule bg-void/65 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] uppercase">
                        <span className={node.active ? 'text-neon-blue' : 'text-muted-text'}>
                          {node.step}
                        </span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            node.active
                              ? 'bg-neon-blue shadow-[0_0_8px_rgba(0,184,255,1)]'
                              : 'bg-muted-text/45'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-ice-white leading-tight">
                        {node.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-rule bg-void/70 p-4">
                    <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                      Ownership Structure
                    </span>
                    <span className="block text-sm font-medium text-ice-white mt-1">
                      {property.ownership.structure}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-rule bg-void/70 p-4">
                    <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                      Tokenization Status
                    </span>
                    <span className="block text-sm font-medium text-neon-blue mt-1">
                      {property.ownership.tokenizationStatus}
                    </span>
                  </div>
                  {property.ownership.nftReference && (
                    <div className="rounded-2xl border border-rule bg-void/70 p-4">
                      <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                        Property NFT Reference
                      </span>
                      <span className="block font-mono text-xs text-ice-white mt-1">
                        {property.ownership.nftReference}
                      </span>
                    </div>
                  )}
                  {property.ownership.availablePortions && (
                    <div className="rounded-2xl border border-rule bg-void/70 p-4">
                      <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                        Available Portions
                      </span>
                      <span className="block text-sm text-ice-white mt-1">
                        {property.ownership.availablePortions}
                      </span>
                    </div>
                  )}
                </div>

                <p className="text-sm text-ice-white/75 leading-relaxed">
                  {property.ownership.notes}
                </p>
              </div>

              <div className="pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted-text uppercase">
                  Proof of Ownership Protocol Roadmap Linked
                </span>
                <button
                  type="button"
                  onClick={() => setEnquiryTarget(property)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.14em] text-neon-blue hover:text-ice-white uppercase transition-colors cursor-pointer"
                >
                  <span>Enquire About This Property</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* F. Financial & Investment Information (strictly honest — no invented numbers!) */}
        <div className="rounded-3xl border border-rule bg-[linear-gradient(155deg,#071633_0%,#030916_60%,#02050B_100%)] p-6 sm:p-9 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
                05 // Financial &amp; Participation Information
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
                {hasVerifiedFinancials ? 'Verified Figures' : 'Participation Terms Upon Enquiry'}
              </h2>

              {hasVerifiedFinancials ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                  {[
                    { k: 'Valuation', v: fin?.valuation },
                    { k: 'Asking Price', v: fin?.askingPrice },
                    { k: 'Min. Participation', v: fin?.minimumParticipation },
                    { k: 'Ownership Portion', v: fin?.ownershipPortion },
                    { k: 'Duration', v: fin?.duration },
                    { k: 'Projected Yield (Est.)', v: fin?.projectedYield },
                  ]
                    .filter((item) => Boolean(item.v))
                    .map((item) => (
                      <div key={item.k} className="rounded-2xl border border-rule bg-void/70 p-4">
                        <span className="block font-mono text-[9px] tracking-[0.14em] text-muted-text uppercase">
                          {item.k}
                        </span>
                        <span className="block font-display font-bold text-lg text-ice-white mt-1 tabular-nums">
                          {item.v}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm sm:text-base text-ice-white/80 leading-relaxed">
                  Contact our team to receive further information about this property and its
                  available ownership opportunities.
                </p>
              )}

              {fin?.disclaimer && (
                <p className="text-xs text-muted-text leading-relaxed">{fin.disclaimer}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setEnquiryTarget(property)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-neon-blue/60 bg-electric-blue/15 hover:bg-electric-blue/30 px-6 py-3.5 font-mono text-xs tracking-[0.14em] text-ice-white uppercase transition-colors cursor-pointer"
            >
              <span>Request Details</span>
              <ArrowUpRight className="w-4 h-4 text-neon-blue" />
            </button>
          </div>
        </div>

        {/* G & H: Location + Property Documents */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* G. Location */}
          <div className="lg:col-span-6 rounded-3xl border border-rule bg-[linear-gradient(160deg,#071633_0%,#02050B_100%)] p-6 sm:p-9 flex flex-col gap-4">
            <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
              06 // Location
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
              Property Location
            </h2>

            <div className="rounded-2xl border border-rule bg-void/70 p-5 flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-electric-blue/15 border border-neon-blue/40 flex items-center justify-center text-neon-blue shrink-0">
                <MapPin className="w-5 h-5" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-display font-bold text-lg text-ice-white">
                  {property.location.displayLocation}
                </span>
                {(property.location.city || property.location.country) && (
                  <span className="font-mono text-xs text-ice-blue">
                    {[property.location.city, property.location.country]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                )}
                {property.location.address && (
                  <span className="text-xs text-muted-text">{property.location.address}</span>
                )}
              </div>
            </div>

            {property.location.description && (
              <p className="text-sm text-muted-text leading-relaxed">
                {property.location.description}
              </p>
            )}

            {property.location.nearbyLandmarks && property.location.nearbyLandmarks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {property.location.nearbyLandmarks.map((lm) => (
                  <span
                    key={lm}
                    className="px-3 py-1 rounded-full border border-rule bg-obsidian font-mono text-[10px] text-ice-blue"
                  >
                    {lm}
                  </span>
                ))}
              </div>
            )}

            <p className="font-mono text-[9.5px] tracking-[0.12em] text-muted-text uppercase pt-2 border-t border-rule">
              {property.location.coordinates
                ? `Coordinates: ${property.location.coordinates.lat.toFixed(4)}, ${property.location.coordinates.lng.toFixed(4)}`
                : 'Map marker omitted until verified property coordinates are published.'}
            </p>
          </div>

          {/* H. Property Documents */}
          <div className="lg:col-span-6 rounded-3xl border border-rule bg-[linear-gradient(160deg,#071633_0%,#02050B_100%)] p-6 sm:p-9 flex flex-col gap-4">
            <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
              07 // Property Documents
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white">
              Documentation Vault
            </h2>

            {property.documents.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {property.documents.map((doc) => {
                  const downloadable = doc.status === 'Public' && Boolean(doc.url);
                  return (
                    <div
                      key={doc.id}
                      className="rounded-2xl border border-rule bg-void/70 p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-electric-blue/15 border border-rule-strong flex items-center justify-center text-neon-blue shrink-0">
                          <FileText className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-ice-white truncate">
                            {doc.title}
                          </span>
                          <span className="block font-mono text-[9px] tracking-[0.12em] text-muted-text uppercase">
                            {doc.type}
                          </span>
                        </div>
                      </div>

                      {downloadable ? (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neon-blue/60 bg-electric-blue/20 font-mono text-[9.5px] text-ice-white uppercase hover:bg-electric-blue/35 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          View
                        </a>
                      ) : (
                        <span className="shrink-0 px-2.5 py-1 rounded-full border border-rule bg-obsidian font-mono text-[9px] tracking-[0.12em] text-muted-text uppercase">
                          Pending
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-text leading-relaxed">
                No public documents have been published for this property yet. Request
                information from the VEST team for updates.
              </p>
            )}

            <p className="font-mono text-[9.5px] tracking-[0.12em] text-muted-text uppercase pt-2 border-t border-rule">
              Private or sensitive ownership documents are never exposed publicly.
            </p>
          </div>
        </div>

        {/* I. Explore More Properties */}
        {related.length > 0 && (
          <section className="pt-8 border-t border-rule">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-[10.5px] tracking-[0.18em] text-neon-blue uppercase">
                  08 // Continue Exploring
                </span>
                <h2 className="font-display font-bold text-3xl sm:text-4xl text-ice-white mt-1">
                  Explore More Properties
                </h2>
                <p className="text-sm text-muted-text mt-1.5 max-w-lg leading-relaxed">
                  Discover more properties and explore additional opportunities within the
                  VEST ecosystem.
                </p>
              </div>

              <button
                type="button"
                onClick={onBackToMarketplace}
                className="shrink-0 inline-flex items-center gap-2 rounded-full border border-rule-strong hover:border-neon-blue bg-obsidian px-5 py-2.5 font-mono text-[10.5px] tracking-[0.14em] text-ice-white uppercase transition-colors cursor-pointer"
              >
                <span>View All Properties</span>
                <ArrowUpRight className="w-4 h-4 text-neon-blue" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((rec, idx) => (
                <PropertyCard
                  key={rec.id}
                  property={rec}
                  index={idx}
                  onView={onViewProperty}
                  onEnquire={setEnquiryTarget}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <PropertyEnquiryModal
        property={enquiryTarget}
        onClose={() => setEnquiryTarget(null)}
      />
    </div>
  );
};
