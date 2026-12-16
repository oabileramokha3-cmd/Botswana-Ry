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
  | 'Mmamashia HQ'
  | 'Gaborone HQ'
  | 'Francistown Depot'
  | 'Pandamatenga Agricultural Hub'
  | 'Ghanzi Branch'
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
  stockStatus: 'In Stock - Mmamashia' | 'In Stock - Gaborone' | 'In Stock - Pandamatenga' | 'In Stock - Francistown' | 'Arriving Soon' | 'Built to Order';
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
  inquiryType:
    | 'Instant Price Quote'
    | 'Pro-Forma Invoice (Bank / CEDA / NDB)'
    | 'CEDA / NDB Pro-Forma Invoice'
    | 'Book a Farm Demonstration'
    | 'Spare Parts & Attachments'
    | 'Trade-in Consultation';
  notes: string;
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
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Archived';

export interface CustomerInquiryRecord extends InquiryFormData {
  id: string;
  referenceId: string;
  status: InquiryStatus;
  assignedTo: string;
  internalNotes: string;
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

