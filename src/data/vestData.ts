export interface ProblemPoint {
  code: string;
  title: string;
  detail: string;
}

export interface SolutionPillar {
  code: string;
  title: string;
  detail: string;
  tag: string;
}

export interface EcosystemChamber {
  id: string;
  index: string;
  category: string;
  shortTitle: string;
  tag: string;
  title: string;
  copy: string;
  meta1: string;
  meta2: string;
  highlights: string[];
  accent: string;
  geometryType: 'token' | 'stable' | 'nft' | 'protocol' | 'marketplace' | 'wallet' | 'card';
}

export interface MarketplaceConcept {
  id: string;
  badge: string;
  category: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  specs: string[];
  ownershipState: string;
  elevation: string;
}

export interface ProtocolLayer {
  layer: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  attributes: string[];
}

export interface TokenAllocation {
  id: string;
  category: string;
  percentage: number;
  tokens: string;
  vesting: string;
  color: string;
  height: number;
}

export type RoadmapStatus = 'pending-confirmation' | 'planned';

export interface RoadmapMilestone {
  id: string;
  quarter: string;
  year: '2025' | '2026' | '2027';
  phase: string;
  title: string;
  items: string[];
  statusLabel: string;
  statusType: RoadmapStatus;
}

export interface TeamMember {
  id: string;
  index: string;
  name: string;
  handle?: string;
  role: string;
  department: string;
  initials: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const PROBLEM_POINTS: ProblemPoint[] = [
  {
    code: 'P-01',
    title: 'Slow, Paper-Heavy Acquisition',
    detail:
      'Traditional property purchases rely on disconnected registries, manual paperwork, and protracted settlement cycles.',
  },
  {
    code: 'P-02',
    title: 'Layered Intermediaries',
    detail:
      'Multiple brokers, custodians, and administrative gatekeepers add friction and opaque costs across every stage of ownership.',
  },
  {
    code: 'P-03',
    title: 'Limited Transparency',
    detail:
      'Fragmented pricing records, unclear provenance, and siloed documentation obscure the true state of property titles.',
  },
  {
    code: 'P-04',
    title: 'Restricted Global Access',
    detail:
      'High capital thresholds and geographic barriers exclude smaller and international participants from real estate.',
  },
  {
    code: 'P-05',
    title: 'Disconnected Digital Rails',
    detail:
      'Legacy property markets lack clean integration with modern blockchain infrastructure and digital asset workflows.',
  },
];

export const SOLUTION_PILLARS: SolutionPillar[] = [
  {
    code: 'S-01',
    title: 'NFT-Backed Proof of Ownership',
    detail: 'Digital ownership records architected to pair property NFTs with verifiable legal documentation.',
    tag: 'VERIFICATION',
  },
  {
    code: 'S-02',
    title: 'Decentralized Property Marketplace',
    detail: 'A unified discovery layer designed for tokenized real-estate access and transparent record inspection.',
    tag: 'DISCOVERY',
  },
  {
    code: 'S-03',
    title: '$VEST Utility Token',
    detail: 'The foundational Layer 1 ecosystem asset coordinating access, governance participation, and incentives.',
    tag: 'CORE ASSET',
  },
  {
    code: 'S-04',
    title: '$VEST Stable Unit',
    detail: 'A proposed stability-oriented transactional currency engineered for predictable property-related settlement.',
    tag: 'SETTLEMENT',
  },
  {
    code: 'S-05',
    title: 'VEST Wallet & VEST Card',
    detail: 'Purpose-built custody and real-world payment pathways connecting ecosystem balances to everyday utility.',
    tag: 'ACCESS',
  },
  {
    code: 'S-06',
    title: 'Real-World Partnerships',
    detail: 'Off-chain architectural, institutional, and financial alliances planned across the development roadmap.',
    tag: 'ALIGNMENT',
  },
];

export const ECOSYSTEM_CHAMBERS: EcosystemChamber[] = [
  {
    id: 'vest-token',
    index: '01',
    category: 'UTILITY',
    shortTitle: '$VEST Token',
    tag: 'CHAMBER 01 // UTILITY TOKEN',
    title: '$VEST — Core Utility Token',
    copy: "The core utility asset of Vinci's Estate, engineered to coordinate governance participation, platform access, and ecosystem incentives across the VEST Layer 1 architecture.",
    meta1: 'TOTAL SUPPLY: 1,000,000,000 $VEST',
    meta2: 'ROLE: ECOSYSTEM UTILITY',
    highlights: ['Layer 1 native coordination', 'Ecosystem governance design', 'Milestone-linked distribution'],
    accent: '#00B7FF',
    geometryType: 'token',
  },
  {
    id: 'vest-stable',
    index: '02',
    category: 'STABILITY',
    shortTitle: '$VEST Stable',
    tag: 'CHAMBER 02 // TRANSACTIONAL STABILITY',
    title: '$VEST Stable',
    copy: 'A proposed stability-oriented transactional currency within the VEST architecture, intended to support predictable property-related settlement and clear accounting.',
    meta1: 'STATUS: PROPOSED COMPONENT',
    meta2: 'ROLE: SETTLEMENT UNIT',
    highlights: ['Designed for property settlement', 'Volatility buffer concept', 'Ecosystem accounting clarity'],
    accent: '#0878F9',
    geometryType: 'stable',
  },
  {
    id: 'property-nfts',
    index: '03',
    category: 'TOKENIZATION',
    shortTitle: 'Property NFTs',
    tag: 'CHAMBER 03 // DIGITAL REPRESENTATION',
    title: 'Property NFTs',
    copy: 'Structured digital representations designed to encapsulate architectural metadata, spatial references, and associated ownership records for real-world properties.',
    meta1: 'TYPE: ASSET REPRESENTATION',
    meta2: 'STATUS: DEVELOPMENT VISION',
    highlights: ['Digital twin indexing', 'Structured asset metadata', 'Linked to verification protocol'],
    accent: '#38BDF8',
    geometryType: 'nft',
  },
  {
    id: 'proof-of-ownership',
    index: '04',
    category: 'VERIFICATION',
    shortTitle: 'Proof of Ownership',
    tag: 'CHAMBER 04 // ATTESTATION PROTOCOL',
    title: 'Proof of Ownership Protocol',
    copy: 'The proposed verification layer connecting property NFTs with verifiable legal documentation, emphasizing authenticity, traceability, and transparent blockchain-based records.',
    meta1: 'LAYER: RECORD ATTESTATION',
    meta2: 'STATUS: IN DEVELOPMENT PLAN',
    highlights: ['Authenticity & provenance', 'Traceable audit trail', 'Document-to-chain linkage'],
    accent: '#00B7FF',
    geometryType: 'protocol',
  },
  {
    id: 'marketplace',
    index: '05',
    category: 'DISCOVERY',
    shortTitle: 'Marketplace',
    tag: 'CHAMBER 05 // DECENTRALIZED EXCHANGE',
    title: 'Decentralized Marketplace',
    copy: 'A conceptual property discovery and settlement environment where tokenized real-estate assets can be explored with clear ownership documentation and architectural context.',
    meta1: 'INVENTORY: CONCEPTUAL PREVIEW',
    meta2: 'ROLE: ASSET DISCOVERY',
    highlights: ['Borderless discovery interface', 'Embedded provenance views', 'No live listings represented'],
    accent: '#0878F9',
    geometryType: 'marketplace',
  },
  {
    id: 'vest-wallet',
    index: '06',
    category: 'CUSTODY',
    shortTitle: 'VEST Wallet',
    tag: 'CHAMBER 06 // DIGITAL CUSTODY',
    title: 'VEST Wallet',
    copy: 'A planned digital custody interface for managing $VEST ecosystem assets, inspecting Proof of Ownership records, and interacting smoothly with the VEST platform.',
    meta1: 'TARGET: Q3 2027 ROADMAP',
    meta2: 'ROLE: PARTICIPANT CUSTODY',
    highlights: ['Asset & record management', 'Unified ownership dashboard', 'Planned mainnet rollout'],
    accent: '#60A5FA',
    geometryType: 'wallet',
  },
  {
    id: 'vest-card',
    index: '07',
    category: 'SPENDING',
    shortTitle: 'VEST Card',
    tag: 'CHAMBER 07 // REAL-WORLD BRIDGE',
    title: 'VEST Card',
    copy: 'A planned payment interface intended to connect digital ecosystem balances with everyday real-world spending pathways via future financial institution partnerships.',
    meta1: 'TARGET: Q4 2027 ROADMAP',
    meta2: 'ROLE: PAYMENT INTERFACE',
    highlights: ['Planned off-chain bridge', 'Everyday utility pathway', 'Institution partner dependent'],
    accent: '#00B7FF',
    geometryType: 'card',
  },
];

export const MARKETPLACE_CONCEPTS: MarketplaceConcept[] = [
  {
    id: 'cliffside-pavilion',
    badge: 'ILLUSTRATIVE CONCEPT 01',
    category: 'COASTAL MONOLITH // CONCEPTUAL',
    title: 'Cliffside Cantilever Pavilion',
    description:
      'Demonstrates how architectural documentation, spatial coordinates, and digital ownership layer indicators are envisioned within the VEST gallery interface.',
    image: '/assets/cliffside-pavilion.jpg',
    alt: 'Illustrative architectural concept of a cantilevered coastal cliffside concrete and glass residence illuminated with subtle blue edges',
    specs: ['Conceptual RWA Interface', 'Architectural Digital Twin Preview', 'No Live Offering'],
    ownershipState: 'CONCEPT',
    elevation: 'SPEC 01 // COASTAL',
  },
  {
    id: 'sky-terrace-tower',
    badge: 'ILLUSTRATIVE CONCEPT 02',
    category: 'URBAN SKY-TOWER // CONCEPTUAL',
    title: 'Modular Sky-Terrace Tower',
    description:
      'Illustrates multi-unit structural telemetry and layered access metadata designed for modular commercial and mixed-use architectural developments.',
    image: '/assets/sky-tower.jpg',
    alt: 'Illustrative architectural concept of a modular urban sky-tower with cantilevered glowing glass terraces at night',
    specs: ['Modular Unit Framework', 'Multi-Layer Metadata View', 'No Live Offering'],
    ownershipState: 'CONCEPT',
    elevation: 'SPEC 02 // VERTICAL',
  },
  {
    id: 'water-sanctuary',
    badge: 'ILLUSTRATIVE CONCEPT 03',
    category: 'HORIZON SANCTUARY // CONCEPTUAL',
    title: 'Reflective Water Sanctuary',
    description:
      'Showcases how future property pages can communicate architectural provenance, environmental context, and blockchain record readiness without visual clutter.',
    image: '/assets/water-sanctuary.jpg',
    alt: 'Illustrative architectural concept of a minimalist concrete and glass pavilion beside calm dark reflective water under a crescent moon',
    specs: ['Provenance Layout Preview', 'Verification Status Slot', 'No Live Offering'],
    ownershipState: 'CONCEPT',
    elevation: 'SPEC 03 // HORIZON',
  },
];

export const PROTOCOL_LAYERS: ProtocolLayer[] = [
  {
    layer: '05',
    code: 'LAYER 05 // INTERFACE',
    title: 'User Interaction Layer',
    subtitle: 'VEST Wallet, Card & Marketplace Discovery',
    description:
      'The surface where participants inspect architectural records, manage ecosystem balances, and verify ownership statuses cleanly.',
    attributes: ['Marketplace Interface', 'VEST Wallet', 'VEST Card Bridge'],
  },
  {
    layer: '04',
    code: 'LAYER 04 // PROTOCOL',
    title: 'Blockchain Infrastructure',
    subtitle: 'Immutable Settlement & Verifiable State Ledger',
    description:
      'Planned Layer 1 foundation designed to record state transitions, ownership references, and ecosystem coordination transparently.',
    attributes: ['Traceable Ledger', 'On-Chain Integrity', 'Consensus Layer'],
  },
  {
    layer: '03',
    code: 'LAYER 03 // ATTESTATION',
    title: 'Ownership Records',
    subtitle: 'Structured Proof of Ownership Documentation',
    description:
      'Bridges verified off-chain legal records with on-chain cryptographic references to reinforce authenticity and ownership clarity.',
    attributes: ['Legal Doc References', 'Provenance History', 'Auditability'],
  },
  {
    layer: '02',
    code: 'LAYER 02 // DIGITAL TWIN',
    title: 'Digital Representation',
    subtitle: 'Property NFTs & Architectural Metadata',
    description:
      'Encapsulates spatial specifications, structural schematics, and asset identifiers as standardized digital modules.',
    attributes: ['Property NFTs', 'Blueprint Indexing', 'Structured Metadata'],
  },
  {
    layer: '01',
    code: 'LAYER 01 // FOUNDATION',
    title: 'Real-World Property',
    subtitle: 'Physical Architectural Structure & Legal Title',
    description:
      'The tangible foundation — real-world buildings and land titles anchored to verifiable off-chain documentation and stewardship.',
    attributes: ['Physical Asset', 'Legal Documentation', 'Off-Chain Anchoring'],
  },
];

export const TOKEN_ALLOCATIONS: TokenAllocation[] = [
  {
    id: 'foundation',
    category: 'Foundation / Community',
    percentage: 35,
    tokens: '350,000,000',
    vesting: 'Gradual release based on roadmap milestones.',
    color: '#0878F9',
    height: 3.4,
  },
  {
    id: 'team',
    category: 'Founding Team',
    percentage: 15,
    tokens: '150,000,000',
    vesting: 'Two-year lock, followed by release over two years.',
    color: '#00B7FF',
    height: 2.2,
  },
  {
    id: 'collab',
    category: 'Collab Sale (NEXA)',
    percentage: 14,
    tokens: '140,000,000',
    vesting: 'Gradual release based on milestones.',
    color: '#123B70',
    height: 2.05,
  },
  {
    id: 'treasury',
    category: 'Treasury / Reserve',
    percentage: 12.5,
    tokens: '125,000,000',
    vesting: 'Locked for two years, then released over the following two years.',
    color: '#005BC0',
    height: 1.9,
  },
  {
    id: 'private',
    category: 'Private Sale',
    percentage: 8,
    tokens: '80,000,000',
    vesting: '20% at TGE, remaining 80% within six months.',
    color: '#4B8EFF',
    height: 1.4,
  },
  {
    id: 'public',
    category: 'Public Sale / IDO',
    percentage: 8,
    tokens: '80,000,000',
    vesting: '100% unlocked at TGE.',
    color: '#80ABFF',
    height: 1.4,
  },
  {
    id: 'partnerships',
    category: 'Partnerships / Collaborations / Marketing',
    percentage: 7.5,
    tokens: '75,000,000',
    vesting: 'Gradual milestone-based release.',
    color: '#3B4662',
    height: 1.3,
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    id: 'q4-2025',
    quarter: 'Q4 2025',
    year: '2025',
    phase: '01',
    title: 'Foundation & Blueprint',
    items: [
      'Website development',
      'Team assembly',
      'Off-chain partnerships',
      'Fundraising collaboration',
      'Research & documentation',
      'Community launch',
    ],
    statusLabel: 'Pending Confirmation',
    statusType: 'pending-confirmation',
  },
  {
    id: 'q1-2026',
    quarter: 'Q1 2026',
    year: '2026',
    phase: '02',
    title: 'Community & Expansion',
    items: [
      'Community development',
      'Property acquisition activities',
      'Team expansion',
      'Website deployment',
      'Ambassador onboarding',
      'Research',
    ],
    statusLabel: 'Pending Confirmation',
    statusType: 'pending-confirmation',
  },
  {
    id: 'q2-2026',
    quarter: 'Q2 2026',
    year: '2026',
    phase: '03',
    title: 'Beta On-Chain Development',
    items: ['Beta on-chain $VEST development', 'Private sale', 'Marketing'],
    statusLabel: 'Pending Confirmation',
    statusType: 'pending-confirmation',
  },
  {
    id: 'q3-2026',
    quarter: 'Q3 2026',
    year: '2026',
    phase: '04',
    title: 'Marketplace & Protocol Testing',
    items: [
      'NFT marketplace launch',
      'Proof of Ownership development and testing',
      'Beta testnet',
      'Property infrastructure',
      'Exchange partnerships',
    ],
    statusLabel: 'Pending Confirmation',
    statusType: 'pending-confirmation',
  },
  {
    id: 'q4-2026',
    quarter: 'Q4 2026',
    year: '2026',
    phase: '05',
    title: 'Integration & Public Distribution',
    items: [
      'Public sale',
      'NFT marketplace deployment',
      'Proof of Ownership integration',
      'Infrastructure expansion',
    ],
    statusLabel: 'Pending Confirmation',
    statusType: 'pending-confirmation',
  },
  {
    id: 'q1-2027',
    quarter: 'Q1 2027',
    year: '2027',
    phase: '06',
    title: 'Testnet Launch',
    items: ['Testnet launch', 'Off-chain infrastructure', 'Tester onboarding'],
    statusLabel: 'Planned',
    statusType: 'planned',
  },
  {
    id: 'q2-2027',
    quarter: 'Q2 2027',
    year: '2027',
    phase: '07',
    title: 'Optimization & Listings',
    items: ['System analysis and optimisation', 'Additional exchange listings'],
    statusLabel: 'Planned',
    statusType: 'planned',
  },
  {
    id: 'q3-2027',
    quarter: 'Q3 2027',
    year: '2027',
    phase: '08',
    title: 'Mainnet & Wallet Deployment',
    items: [
      'Mainnet launch',
      'VEST Wallet deployment',
      "Official off-chain launch of Vinci's Estate",
    ],
    statusLabel: 'Planned',
    statusType: 'planned',
  },
  {
    id: 'q4-2027',
    quarter: 'Q4 2027',
    year: '2027',
    phase: '09',
    title: 'Financial Rails & VEST Card',
    items: ['Local financial institution partnerships', 'VEST Card launch'],
    statusLabel: 'Planned',
    statusType: 'planned',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'vinci',
    index: '01',
    name: 'S.U. VINCI',
    role: 'Founder & Chief Visionary Officer',
    department: 'LEADERSHIP',
    initials: 'SV',
  },
  {
    id: 'kehinde',
    index: '02',
    name: 'ANIFOWOSHE KEHINDE',
    handle: 'Shinobii X',
    role: 'PRM / Chief Financial Officer',
    department: 'FINANCE & PR',
    initials: 'AK',
  },
  {
    id: 'temple',
    index: '03',
    name: 'TEMPLE EZEKIEL',
    handle: 'Web3temple',
    role: 'Lead Marketing Strategist',
    department: 'STRATEGY',
    initials: 'TE',
  },
  {
    id: 'favour',
    index: '04',
    name: 'ANTHONY FAVOUR',
    handle: 'Fave',
    role: 'Social Media Manager',
    department: 'COMMUNICATIONS',
    initials: 'AF',
  },
  {
    id: 'daniel',
    index: '05',
    name: 'OGUNTOYINBO DANIEL',
    handle: 'Hunter',
    role: 'Community Lead',
    department: 'COMMUNITY',
    initials: 'OD',
  },
  {
    id: 'jessica',
    index: '06',
    name: 'STANLEY JESSICA',
    handle: 'Web3baby',
    role: 'Marketing Assistant & Public Relations Speaker',
    department: 'PUBLIC RELATIONS',
    initials: 'SJ',
  },
  {
    id: 'opeyemi',
    index: '07',
    name: 'OPEYEMI AMAZING',
    handle: 'YFCB',
    role: 'Partnerships / Strategic Alliances',
    department: 'ALLIANCES',
    initials: 'OA',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "What is VEST (Vinci's Estate)?",
    a: "VEST (Vinci's Estate) is a Layer 1 blockchain project designed to bridge cryptocurrency and traditional real estate through tokenized property ownership, NFT-backed records, and decentralized infrastructure.",
  },
  {
    q: 'What components make up the VEST Ecosystem?',
    a: 'The documented ecosystem encompasses $VEST (utility token), $VEST Stable (proposed transactional currency), Property NFTs, the Proof of Ownership Protocol, the Decentralized Marketplace, VEST Wallet, and VEST Card.',
  },
  {
    q: 'Are the marketplace properties live investment offerings?',
    a: 'No. All property visuals shown in the marketplace showcase are illustrative architectural concepts demonstrating the intended discovery interface. No live listings, prices, rental yields, or investment offerings are represented.',
  },
  {
    q: 'How is the 1,000,000,000 $VEST supply allocated?',
    a: 'Supply is distributed across Foundation / Community (35%), Founding Team (15%), Collab Sale NEXA (14%), Treasury / Reserve (12.5%), Private Sale (8%), Public Sale / IDO (8%), and Partnerships / Collaborations / Marketing (7.5%).',
  },
  {
    q: 'Is the Proof of Ownership Protocol or Mainnet currently live?',
    a: 'These components are part of the documented development roadmap extending through Q4 2027. Milestone statuses remain marked as Pending Confirmation or Planned until explicitly verified by the project team.',
  },
];

export const NAV_LINKS = [
  { label: 'VISION', href: '#vision' },
  { label: 'CHAMBER', href: '#chamber' },
  { label: 'ECOSYSTEM', href: '#ecosystem' },
  { label: 'MARKETPLACE', href: '#marketplace' },
  { label: 'TOKENOMICS', href: '#tokenomics' },
  { label: 'ROADMAP', href: '#roadmap' },
  { label: 'TEAM', href: '#team' },
];

export const CONTACT_INFO = {
  email: 'vest.rwa@gmail.com',
  emailHref: 'mailto:vest.rwa@gmail.com',
  xHandle: '@Vincisestate',
  xUrl: 'https://x.com/Vincisestate',
};
