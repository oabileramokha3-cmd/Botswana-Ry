export type MachineryCategory = 
  | 'all'
  | 'tractors'
  | 'loaders'
  | 'tillage'
  | 'planting'
  | 'sprayers'
  | 'harvesting'
  | 'trailers'
  | 'feed';

export type MachineryCondition = 'All' | 'Brand New' | 'Certified Pre-Owned';

export type BotswanaLocation = 
  | 'Mmamashia Main Warehouse'
  | 'Mmamashia HQ'
  | 'Kang, Botswana'
  | 'Francistown, Botswana'
  | 'Palapye, Botswana'
  | 'Oodi, Botswana'
  | 'Nationwide Delivery';

export interface MachineryVariantSpec {
  model: string;
  specs: Record<string, string>;
}

export interface MachineryItem {
  id: string;
  name: string;
  model: string;
  category: MachineryCategory;
  categoryLabel: string;
  condition: 'Brand New' | 'Certified Pre-Owned';
  year: number;
  priceBWP: number;
  isPriceOnRequest?: boolean;
  hpRating?: number; // e.g. 75
  hpRequired?: string; // e.g. "40 - 60 HP" for implements
  workingWidth?: string; // e.g. "1,800 mm"
  capacity?: string; // e.g. "600 Litres", "5,000 kg"
  stockStatus:
    | 'In Stock - Mmamashia'
    | 'In Stock - Kang'
    | 'In Stock - Francistown'
    | 'In Stock - Palapye'
    | 'In Stock - Oodi'
    | 'In Stock - Gaborone'
    | 'In Stock - Pandamatenga'
    | 'Arriving Soon'
    | 'Built to Order';
  location: string;
  images: string[];
  featured: boolean;
  tagline: string;
  shortDescription: string;
  overview: string;
  keyFeatures: string[];
  idealFor: string;
  specs: {
    engine?: string;
    cylinders?: number;
    displacement?: string;
    fuelTankCapacity?: string;
    transmission?: string;
    gears?: string;
    hydraulics?: string;
    pto?: string;
    threePointLinkage?: string;
    liftCapacity?: string;
    weightKg?: number;
    dimensions?: string;
    warranty: string;
    discsOrShanks?: string;
    seedCapacity?: string;
    boomWidth?: string;
    workingWidth?: string;
    capacity?: string;
  };
  specRows?: { label: string; value: string }[];
  variants?: MachineryVariantSpec[];
  suitableCrops?: string[];
}

export interface FilterState {
  searchQuery: string;
  category: MachineryCategory;
  condition: string;
  minPrice: number;
  maxPrice: number;
  minHp: number;
  maxHp: number;
  stockOnly: boolean;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'hp-desc' | 'newest';
}

export interface InquiryFormData {
  fullName: string;
  phone: string;
  email: string;
  district: string;
  farmingType: 'Commercial Arable' | 'Horticulture' | 'Cattle Ranching' | 'Smallholder / Communal' | 'Contractor';
  machineryId?: string;
  machineryName?: string;
  preferredSalesId?: string;
  preferredSalesName?: string;
  inquiryType:
    | 'Instant Price Quote'
    | 'Pro-Forma Invoice (Bank / CEDA / NDB)'
    | 'CEDA / NDB Pro-Forma Invoice'
    | 'Book a Farm Demonstration'
    | 'Spare Parts & Attachments'
    | 'Trade-in Consultation';
  notes: string;
}

export interface SentQuoteRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  sentVia: 'email' | 'whatsapp';
  recipientEmail?: string;
  subject?: string;
  message?: string;
  emailSent: boolean;
  deliveryNote?: string;
  sentBy: string;
  sentAt: string;
}

export interface BranchLocation {
  name: string;
  address: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  email: string;
  hours: string;
  facilities: string;
  isHQ: boolean;
}

export type PortalRole = 'admin' | 'staff' | 'owner';

export interface PortalUserPublic {
  id: string;
  username: string;
  displayName: string;
  role: PortalRole;
  branch: string;
  active: boolean;
  title?: string;
  photoUrl?: string;
  whatsapp?: string;
  whatsappLink?: string;
  showOnWebsite?: boolean;
  lastLoginAt?: string;
  sessionStartedAt?: string;
  lastActiveAt?: string;
  loggedOutAt?: string;
  passwordSet?: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface SalesRepPublic {
  id: string;
  displayName: string;
  title: string;
  branch: string;
  photoUrl: string;
  whatsapp: string;
  whatsappUrl: string;
}

export interface SiteFaqItem {
  question: string;
  answer: string;
}

export interface SiteServiceCard {
  title: string;
  description: string;
  highlight: string;
}

export interface SiteSettings {
  companyName?: string;
  tagline?: string;
  logoUrl?: string;
  heroBackgroundUrl: string;
  heroHeadlinePrefix?: string;
  heroHeadlineHighlight?: string;
  heroHeadlineSuffix?: string;
  heroDescription?: string;
  catalogPdfUrl?: string;

  address?: string;
  phoneDisplay?: string;
  whatsappDisplay?: string;
  harvestHotline?: string;
  email?: string;
  websiteDisplay?: string;
  websiteUrl?: string;
  facebookUrl?: string;
  hoursWeekday?: string;
  hoursSaturday?: string;

  inventoryBadge?: string;
  inventoryTitle?: string;
  inventorySubtitle?: string;

  salesTeamBadge?: string;
  salesTeamTitle?: string;
  salesTeamSubtitle?: string;

  servicesBadge?: string;
  servicesTitle?: string;
  servicesSubtitle?: string;
  serviceCards?: SiteServiceCard[];

  locationsBadge?: string;
  locationsTitle?: string;
  locationsSubtitle?: string;

  reviewsBadge?: string;
  reviewsTitle?: string;
  reviewsSubtitle?: string;

  faqBadge?: string;
  faqTitle?: string;
  faqSubtitle?: string;
  faqs?: SiteFaqItem[];

  contactBadge?: string;
  contactTitle?: string;
  contactSubtitle?: string;
  fundingBadgeText?: string;

  footerAboutText?: string;
  footerLineupSummary?: string;
  footerCopyrightText?: string;

  updatedAt?: string;
  updatedBy?: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Archived';

export interface CustomerInquiryRecord extends InquiryFormData {
  id: string;
  referenceId: string;
  status: InquiryStatus;
  assignedTo: string;
  takenById?: string;
  takenByName?: string;
  takenByUsername?: string;
  takenAt?: string;
  internalNotes: string;
  sentQuotes?: SentQuoteRecord[];
  createdAt: string;
  updatedAt: string;
}

export type ServiceRequestStatus = 'New' | 'Dispatched' | 'Completed' | 'Cancelled';

export interface ServiceRequestPayload {
  name: string;
  phone: string;
  district: string;
  machineModel: string;
  serviceType: string;
  description: string;
}

export interface ServiceRequestRecord extends ServiceRequestPayload {
  id: string;
  referenceId: string;
  status: ServiceRequestStatus;
  assignedTechnician: string;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSubmissionPayload {
  author: string;
  location: string;
  equipmentPurchased?: string;
  rating: number;
  text: string;
}

export interface CustomerReview extends ReviewSubmissionPayload {
  id: string;
  createdAt: string;
}

