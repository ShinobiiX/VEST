export type PropertyCategory =
  | 'Residential'
  | 'Commercial'
  | 'Luxury Properties'
  | 'Development Projects'
  | 'Land';

export type PropertyAvailability =
  | 'Preview / Enquiry Open'
  | 'Upcoming Concept'
  | 'Documentation Pending'
  | 'Unavailable';

export interface PropertyImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface PropertySpecs {
  propertyType: string;
  bedrooms?: number;
  bathrooms?: number;
  buildingSize?: string;
  landSize?: string;
  furnishing?: string;
  parking?: string;
  facilities?: string[];
  floors?: string;
  zoning?: string;
}

export interface PropertyOwnership {
  structure: string;
  verificationStatus: 'Conceptual Preview' | 'Pending Verification' | 'Verified';
  tokenizationStatus: 'Not Yet Tokenized' | 'In Planning' | 'Verified On-Chain';
  nftReference?: string;
  availablePortions?: string;
  participationRequirements?: string;
  notes: string;
}

export interface PropertyFinancials {
  isVerified: boolean;
  valuation?: string;
  askingPrice?: string;
  minimumParticipation?: string;
  ownershipPortion?: string;
  availablePortions?: string;
  duration?: string;
  projectedYield?: string;
  estimatedRentalIncome?: string;
  disclaimer?: string;
}

export interface PropertyLocation {
  displayLocation: string;
  regionLabel: string;
  city?: string;
  country?: string;
  address?: string;
  nearbyLandmarks?: string[];
  description?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface PropertyDocument {
  id: string;
  title: string;
  type:
    | 'Property Information'
    | 'Ownership Documentation'
    | 'Verification Documentation'
    | 'Legal Documentation'
    | 'Property Report';
  status: 'Public' | 'Pending Verification';
  url?: string;
}

export interface PropertyRecord {
  id: string;
  slug: string;
  referenceCode: string;
  name: string;
  category: PropertyCategory;
  shortDescription: string;
  description: string[];
  availability: PropertyAvailability;
  isDemoRecord: true | false;
  featured?: boolean;
  images: PropertyImage[];
  specs: PropertySpecs;
  amenities: string[];
  ownership: PropertyOwnership;
  financials?: PropertyFinancials;
  location: PropertyLocation;
  documents: PropertyDocument[];
  highlights: string[];
  /** Reserved metadata slot for future authenticated portfolio / saved-item features */
  futureFlags?: {
    saveable?: boolean;
    portfolioEligible?: boolean;
  };
}

export type EnquiryType = 'contact' | 'property' | 'investment' | 'listing';

export interface PropertyEnquiryPayload {
  enquiryType?: EnquiryType;
  propertyId?: string;
  propertySlug?: string;
  propertyName?: string;
  propertyReference?: string;
  propertyCategory?: string;
  topic?: string;
  sourceUrl?: string;
  startedAt?: number;
  extraFields?: Record<string, string>;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  honeypot?: string;
  submittedAt: string;
}

export interface PropertyEnquiryResult {
  ok: boolean;
  referenceId: string;
  notificationSent: boolean;
  confirmationSent: boolean;
  brevoMessageId?: string;
  mode: 'api';
  message: string;
}
