export type MachineryCategory = 
  | 'all'
  | 'tractors'
  | 'tillage'
  | 'planting'
  | 'sprayers'
  | 'harvesting'
  | 'trailers'
  | 'feed';

export type MachineryCondition = 'All' | 'Brand New' | 'Certified Pre-Owned';

export type BotswanaLocation = 
  | 'Gaborone HQ'
  | 'Francistown Depot'
  | 'Pandamatenga Agricultural Hub'
  | 'Ghanzi Branch'
  | 'Nationwide Delivery';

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
  hpRating?: number; // e.g. 185
  hpRequired?: string; // e.g. "80 - 120 HP" for implements
  workingWidth?: string; // e.g. "4.2m"
  capacity?: string; // e.g. "1,200 Litres", "8 Tonne"
  stockStatus: 'In Stock - Gaborone' | 'In Stock - Pandamatenga' | 'In Stock - Francistown' | 'Arriving Soon' | 'Built to Order';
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
  inquiryType: 'Instant Price Quote' | 'CEDA / NDB Pro-Forma Invoice' | 'Book a Farm Demonstration' | 'Spare Parts & Attachments' | 'Trade-in Consultation';
  notes: string;
}
