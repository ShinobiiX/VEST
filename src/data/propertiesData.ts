import { PropertyCategory, PropertyRecord } from '../types/property';

export const PROPERTY_CATEGORIES: PropertyCategory[] = [
  'Residential',
  'Commercial',
  'Luxury Properties',
  'Development Projects',
  'Land',
];

/**
 * Modular Marketplace Data Layer
 * ---------------------------------------------------------------------------
 * Replace or hydrate this array from a CMS / backend API once verified live
 * inventory is approved by the project owner.
 *
 * INTEGRITY NOTICE:
 * All records below are explicitly marked `isDemoRecord: true` and reuse
 * existing conceptual VEST studio renders from `/public/assets/`.
 * No fictional prices, yields, addresses, funding percentages, legal files,
 * or map coordinates are populated.
 */
export const PROPERTIES_DATA: PropertyRecord[] = [
  {
    id: 'prop-cliffside-pavilion',
    slug: 'cliffside-cantilever-pavilion',
    referenceCode: 'VEST-DEMO-001',
    name: 'Cliffside Cantilever Pavilion',
    category: 'Luxury Properties',
    shortDescription:
      'Sample architectural luxury concept demonstrating how cantilevered coastal residences, spatial specs, and ownership readiness are presented inside VEST.',
    description: [
      'This clearly labeled sample record illustrates how a verified luxury residential asset will appear inside the VEST Property Marketplace once live inventory is published by the project team.',
      'Designed around panoramic glass elevations and precision structural terraces, the concept showcases how VEST pairs architectural presentation with structured verification metadata and direct team enquiries — without requiring account creation.',
      'No live offering, verified valuation, or on-chain tokenization status is active for this preview record. Contact the team to discuss upcoming opportunities within the Vinci\'s Estate ecosystem.',
    ],
    availability: 'Preview / Enquiry Open',
    isDemoRecord: true,
    featured: true,
    images: [
      {
        url: '/assets/cliffside-pavilion.jpg',
        alt: 'Illustrative architectural concept of a cantilevered coastal cliffside concrete and glass residence',
        caption: 'Exterior concept elevation — illustrative studio render',
      },
      {
        url: '/assets/digital-twin.jpg',
        alt: 'Luminous blue holographic digital twin building concept',
        caption: 'Digital twin representation slot — conceptual visualization',
      },
      {
        url: '/assets/blueprint-structure.jpg',
        alt: 'Cyan architectural wireframe blueprint structure',
        caption: 'Structural documentation layer — illustrative schematic',
      },
    ],
    specs: {
      propertyType: 'Coastal Pavilion (Concept)',
      facilities: ['Panoramic Glass Terraces', 'Private Access Deck'],
    },
    amenities: [
      'Architectural Concept Showcase',
      'Digital Twin Preview Slot',
      'Structured Documentation Ready',
      'Direct Team Enquiry Channel',
    ],
    ownership: {
      structure: 'Structure Pending Verified Documentation',
      verificationStatus: 'Conceptual Preview',
      tokenizationStatus: 'Not Yet Tokenized',
      notes:
        'This sample record demonstrates VEST\'s intended Proof of Ownership layout. Actual NFT issuance, legal deed pairing, and participation terms will only appear after owner verification.',
    },
    financials: {
      isVerified: false,
      disclaimer:
        'No verified valuation, asking price, rental yield, or participation terms have been published for this sample record.',
    },
    location: {
      displayLocation: 'Coastal Corridor · Illustrative Region',
      regionLabel: 'Coastal (Concept)',
      description:
        'Specific street addresses, city details, and map coordinates are intentionally withheld on sample records until verified property assets are formally onboarded.',
    },
    documents: [
      {
        id: 'doc-cp-01',
        title: 'Property Information Brief',
        type: 'Property Information',
        status: 'Pending Verification',
      },
      {
        id: 'doc-cp-02',
        title: 'Ownership & Title Documentation',
        type: 'Ownership Documentation',
        status: 'Pending Verification',
      },
    ],
    highlights: [
      'Illustrative RWA interface record',
      'No live financial offering',
      'Enquiry-first access without sign-in',
    ],
    futureFlags: {
      saveable: true,
      portfolioEligible: false,
    },
  },
  {
    id: 'prop-sky-terrace-tower',
    slug: 'modular-sky-terrace-tower',
    referenceCode: 'VEST-DEMO-002',
    name: 'Modular Sky-Terrace Tower',
    category: 'Commercial',
    shortDescription:
      'Sample multi-level commercial and mixed-use concept illustrating how modular vertical assets, unit schemas, and verification statuses map cleanly onto VEST.',
    description: [
      'The Modular Sky-Terrace Tower is a conceptual showcase created to demonstrate how commercial and mixed-use developments are structured inside the VEST marketplace without forcing residential-only fields.',
      'Vertical developments introduce distinct specification layers such as structural elevation, modular zoning slots, and phased documentation checkpoints. Each field on this page adapts dynamically to available verified data.',
      'This is an illustrative demo entry with no active listing, confirmed tenant revenue, or fractionalized token sale. Reach out through the enquiry panel for verified project updates.',
    ],
    availability: 'Upcoming Concept',
    isDemoRecord: true,
    featured: true,
    images: [
      {
        url: '/assets/sky-tower.jpg',
        alt: 'Illustrative architectural concept of a modular urban sky-tower with illuminated glass terraces',
        caption: 'Urban vertical concept — illustrative studio render',
      },
      {
        url: '/assets/vest-proof-strata.jpg',
        alt: 'Titanium and smoked sapphire glass vault representing layered verification strata',
        caption: 'Multi-layer verification framework — concept graphic',
      },
    ],
    specs: {
      propertyType: 'Mixed-Use Vertical Tower (Concept)',
      zoning: 'Commercial / Mixed-Use (Conceptual)',
      facilities: ['Cantilevered Sky Terraces', 'Modular Floor Plates'],
    },
    amenities: [
      'Modular Multi-Unit Architecture',
      'Commercial Specification Layout',
      'Verification Layer Readiness',
      'Structured Enquiry Routing',
    ],
    ownership: {
      structure: 'Multi-Unit Framework Pending Legal Review',
      verificationStatus: 'Conceptual Preview',
      tokenizationStatus: 'In Planning',
      notes:
        'Commercial ownership structures and any future blockchain participation mechanisms remain subject to legal confirmation and formal owner onboarding.',
    },
    financials: {
      isVerified: false,
      disclaimer:
        'Financial metrics, valuations, lease schedules, and minimum participation figures are omitted pending verified project documentation.',
    },
    location: {
      displayLocation: 'Metropolitan Core · Illustrative Region',
      regionLabel: 'Urban (Concept)',
      description:
        'No physical address or map pin is attached to this demo listing. Verified location data will populate automatically once real commercial assets are approved.',
    },
    documents: [
      {
        id: 'doc-st-01',
        title: 'Commercial Asset Overview',
        type: 'Property Report',
        status: 'Pending Verification',
      },
      {
        id: 'doc-st-02',
        title: 'Verification Protocol Checklist',
        type: 'Verification Documentation',
        status: 'Pending Verification',
      },
    ],
    highlights: [
      'Non-residential schema support',
      'Clear demo / preview labeling',
      'Ready for future live inventory',
    ],
    futureFlags: {
      saveable: true,
      portfolioEligible: false,
    },
  },
  {
    id: 'prop-water-sanctuary',
    slug: 'reflective-water-sanctuary',
    referenceCode: 'VEST-DEMO-003',
    name: 'Reflective Water Sanctuary',
    category: 'Residential',
    shortDescription:
      'Sample minimalist residential concept highlighting clean provenance tracking, serene architectural framing, and transparent verification states.',
    description: [
      'Built as a restrained residential interface reference, the Reflective Water Sanctuary shows how future standalone properties can communicate architectural identity and documentation status clearly without visual clutter.',
      'Only verified property attributes appear in the specification table; unconfirmed counts, prices, and historical deeds are intentionally left blank rather than invented.',
      'Interested in learning how Vinci\'s Estate plans to onboard residential properties and connect them to the Proof of Ownership Protocol? Send a direct enquiry below.',
    ],
    availability: 'Preview / Enquiry Open',
    isDemoRecord: true,
    images: [
      {
        url: '/assets/water-sanctuary.jpg',
        alt: 'Illustrative architectural concept of a minimalist concrete and glass pavilion beside calm dark reflective water',
        caption: 'Waterfront pavilion elevation — illustrative studio render',
      },
      {
        url: '/assets/blueprint-structure.jpg',
        alt: 'Cyan architectural blueprint wireframe structure',
        caption: 'Architectural drafting slot — concept schematic',
      },
    ],
    specs: {
      propertyType: 'Minimalist Pavilion Residence (Concept)',
      facilities: ['Reflective Courtyard Margin', 'Architectural Glazing'],
    },
    amenities: [
      'Minimalist Architectural Layout',
      'Provenance Status Slot',
      'Direct Team Contact Panel',
    ],
    ownership: {
      structure: 'Single-Asset Title (Conceptual Slot)',
      verificationStatus: 'Conceptual Preview',
      tokenizationStatus: 'Not Yet Tokenized',
      notes:
        'Proof of Ownership attestation is part of the documented VEST roadmap and is not yet operational for this illustrative sample listing.',
    },
    financials: {
      isVerified: false,
    },
    location: {
      displayLocation: 'Waterfront Horizon · Illustrative Region',
      regionLabel: 'Waterfront (Concept)',
      description:
        'Exact geographical coordinates and street details will only be displayed for verified, publicly approved real estate records.',
    },
    documents: [
      {
        id: 'doc-ws-01',
        title: 'Conceptual Specification Sheet',
        type: 'Property Information',
        status: 'Pending Verification',
      },
    ],
    highlights: [
      'Clean omission of unverified specs',
      'Honest ownership state indicators',
      'Zero mandatory sign-in to enquire',
    ],
    futureFlags: {
      saveable: true,
      portfolioEligible: false,
    },
  },
  {
    id: 'prop-obsidian-cadastre-parcel',
    slug: 'digital-cadastre-land-parcel',
    referenceCode: 'VEST-DEMO-004',
    name: 'Topographic Cadastre Land Parcel',
    category: 'Land',
    shortDescription:
      'Sample land and cadastral record demonstrating how raw parcels and boundary documentation can be modeled separately from built residential homes.',
    description: [
      'Not every asset within Vinci\'s Estate is a finished building. This sample land parcel demonstrates how VEST accommodates land holdings, zoning metadata, and boundary verification slots inside the same dynamic property engine.',
      'By omitting irrelevant residential metrics like bedrooms or furnishing status, the detail view stays strictly truthful and tailored to the property category.',
      'Use the enquiry button to speak directly with the team regarding land partnerships or future cadastral onboarding.',
    ],
    availability: 'Documentation Pending',
    isDemoRecord: true,
    images: [
      {
        url: '/assets/vest-horizon-finale.jpg',
        alt: 'Obsidian digital topographic land parcel horizon illuminated with subtle electric blue contour lines',
        caption: 'Topographic parcel visualization — illustrative render',
      },
    ],
    specs: {
      propertyType: 'Cadastral Land Parcel (Concept)',
      zoning: 'To Be Confirmed Upon Onboarding',
    },
    amenities: [
      'Parcel Boundary Metadata Slot',
      'Topographic Visualization Frame',
      'Category-Adaptive Spec Table',
    ],
    ownership: {
      structure: 'Land Title Record (Pending Verification)',
      verificationStatus: 'Pending Verification',
      tokenizationStatus: 'Not Yet Tokenized',
      notes:
        'Physical land surveys, title records, and legal reviews must be completed and verified by the project owner before any on-chain representation is linked.',
    },
    financials: {
      isVerified: false,
    },
    location: {
      displayLocation: 'Cadastral Sector · Illustrative Region',
      regionLabel: 'Land Sector (Concept)',
      description:
        'No physical plot coordinates are published on this demo record. Verified survey locations will display here once approved.',
    },
    documents: [
      {
        id: 'doc-lc-01',
        title: 'Boundary & Survey Documentation',
        type: 'Legal Documentation',
        status: 'Pending Verification',
      },
    ],
    highlights: [
      'Purpose-built for Land category',
      'Single-image graceful fallback',
      'No fabricated survey coordinates',
    ],
    futureFlags: {
      saveable: true,
      portfolioEligible: false,
    },
  },
  {
    id: 'prop-obsidian-monolith-project',
    slug: 'obsidian-pavilion-development',
    referenceCode: 'VEST-DEMO-005',
    name: 'Obsidian Monolith Development',
    category: 'Development Projects',
    shortDescription:
      'Sample flagship architectural development concept showcasing phased project milestones, digital-twin previews, and institutional enquiry workflows.',
    description: [
      'The Obsidian Monolith Development record illustrates how upcoming ground-up or phased architectural projects can be introduced early in the VEST pipeline.',
      'Project stakeholders can evaluate architectural intent, review documentation readiness, and register interest directly with the VEST team while formal structuring progresses.',
      'As with every sample entry in this preview build, no live fundraising, projected return figures, or guaranteed timelines are represented.',
    ],
    availability: 'Upcoming Concept',
    isDemoRecord: true,
    images: [
      {
        url: '/assets/vest-hero-obsidian.jpg',
        alt: 'Architectural studio render of a cantilevered obsidian and smoked sapphire monolith structure',
        caption: 'Flagship development study — illustrative render',
      },
      {
        url: '/assets/vest-proof-strata.jpg',
        alt: 'Five-strata titanium and glass verification vault graphic',
        caption: 'Planned verification strata model — concept graphic',
      },
    ],
    specs: {
      propertyType: 'Architectural Development (Concept)',
      facilities: ['Phased Structural Framework', 'Digital Twin Preview Ready'],
    },
    amenities: [
      'Phased Documentation Pipeline',
      'Architectural Study Gallery',
      'Institutional Enquiry Channel',
    ],
    ownership: {
      structure: 'Development Structure Under Evaluation',
      verificationStatus: 'Conceptual Preview',
      tokenizationStatus: 'In Planning',
      notes:
        'Development milestones and any future digital participation models remain conceptual until formally verified and published by Vinci\'s Estate.',
    },
    financials: {
      isVerified: false,
      disclaimer:
        'No funding progress, target raises, or return projections are published for this conceptual development preview.',
    },
    location: {
      displayLocation: 'Development Zone · Illustrative Region',
      regionLabel: 'Development (Concept)',
      description:
        'Location details remain illustrative placeholders until formal site approvals are confirmed for public listing.',
    },
    documents: [
      {
        id: 'doc-om-01',
        title: 'Project Concept Dossier',
        type: 'Property Information',
        status: 'Pending Verification',
      },
    ],
    highlights: [
      'Phased development template',
      'Strict non-promissory copy',
      'Drop-in CMS replacement ready',
    ],
    futureFlags: {
      saveable: true,
      portfolioEligible: false,
    },
  },
];

export function getPropertyBySlug(slug: string): PropertyRecord | undefined {
  return PROPERTIES_DATA.find((p) => p.slug === slug);
}

export function getRelatedProperties(currentSlug: string, limit = 3): PropertyRecord[] {
  const current = getPropertyBySlug(currentSlug);
  const others = PROPERTIES_DATA.filter((p) => p.slug !== currentSlug);
  if (!current) return others.slice(0, limit);

  // Prefer same category first, then featured, preserving deterministic order
  return [...others]
    .sort((a, b) => {
      const aScore = (a.category === current.category ? 2 : 0) + (a.featured ? 1 : 0);
      const bScore = (b.category === current.category ? 2 : 0) + (b.featured ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, limit);
}

export function getUniqueRegions(records: PropertyRecord[]): string[] {
  return Array.from(new Set(records.map((r) => r.location.regionLabel))).sort();
}
