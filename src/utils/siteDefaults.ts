import { FAQS } from '../data/inventory.ts';
import type { SiteFaqItem, SiteServiceCard, SiteSettings } from '../types/index.ts';
import { RY_AGRI_CONTACT } from './contact.ts';

export const DEFAULT_SERVICE_CARDS: SiteServiceCard[] = [
  {
    title: 'On-Farm 4x4 Mobile Field Workshops',
    description:
      'Equipped with heavy hydraulic presses, generators, oil evacuation pumps, and digital engine diagnostic units to perform full services right in your field.',
    highlight: 'Covers all 10 districts in Botswana',
  },
  {
    title: 'P8.5M In-Stock Genuine Spare Parts',
    description:
      'Full warehouse inventory of original fuel filters, hydraulic seal kits, boron disc blades, shear pins, alternator belts, and clutches stocked at our Mmamashia Main Warehouse with dispatch to Kang, Francistown, Palapye, and Oodi.',
    highlight: 'Same-day collection or next-day courier dispatch',
  },
  {
    title: 'Harvest Season Emergency Breakdown',
    description:
      'During crucial planting and harvesting windows in Pandamatenga and Barolong, our rapid-response technicians operate extended 24/7 coverage.',
    highlight: 'Harvest hotline: +267 71 889 900',
  },
];

export const DEFAULT_SITE_SETTINGS: Required<
  Omit<SiteSettings, 'updatedAt' | 'updatedBy'>
> = {
  companyName: RY_AGRI_CONTACT.companyName,
  tagline: RY_AGRI_CONTACT.tagline,
  logoUrl: RY_AGRI_CONTACT.logoUrl,
  heroBackgroundUrl: '/assets/catalog/field-tractor-trailer.jpg',
  heroHeadlinePrefix: 'BUILT FOR',
  heroHeadlineHighlight: 'BOTSWANA’S EARTH.',
  heroHeadlineSuffix: 'POWERED BY RY AGRI.',
  heroDescription:
    'One-stop service of agricultural machinery from our Main Warehouse at No 4, Lot 28, Mmamashia, Botswana, with regional inventory in Kang, Francistown, Palapye, and Oodi. Equipping Botswana’s farmers with 4WD tractors, wheel loaders, disc ploughs, planters, balers, sprayers, mills, and water pumps — welcoming cash buyers as well as customers funded by CEDA, NDB, and commercial banks.',
  catalogPdfUrl: RY_AGRI_CONTACT.catalogPdfUrl,

  address: RY_AGRI_CONTACT.address,
  phoneDisplay: RY_AGRI_CONTACT.phoneDisplay,
  whatsappDisplay: RY_AGRI_CONTACT.whatsappDisplay,
  harvestHotline: '+267 71 889 900',
  email: RY_AGRI_CONTACT.email,
  websiteDisplay: RY_AGRI_CONTACT.websiteDisplay,
  websiteUrl: RY_AGRI_CONTACT.website,
  facebookUrl: RY_AGRI_CONTACT.facebookUrl,
  hoursWeekday: 'Monday - Friday: 07:30 - 17:00',
  hoursSaturday: 'Saturday: 08:00 - 13:00 (Harvest On-Call)',

  inventoryBadge: 'Agricultural Machinery & Implements Inventory',
  inventoryTitle: 'FARMING MACHINES & TRACTORS IN STOCK',
  inventorySubtitle:
    'Explore brand new 4WD & walking tractors, wheel loaders, mini excavators, disc ploughs, planters, boom sprayers, harvesters, balers, mills, and diesel water pumps from our official May 2026 catalog.',

  salesTeamBadge: 'Dedicated Sales Consultants',
  salesTeamTitle: 'MEET OUR BOTSWANA SALES TEAM',
  salesTeamSubtitle:
    'Message a sales consultant on WhatsApp or route your quotation enquiry to your chosen representative or our General Quotation Desk.',

  servicesBadge: 'Nationwide After-Sales Support',
  servicesTitle: 'MOBILE FIELD SERVICE & GENUINE SPARE PARTS',
  servicesSubtitle:
    'Never haul your tractor back to town. Our heavy-duty 4x4 mobile workshop vehicles travel directly to your lands and cattle posts across Botswana.',
  serviceCards: DEFAULT_SERVICE_CARDS.map((c) => ({ ...c })),

  locationsBadge: 'Nationwide Inventory Network',
  locationsTitle: 'MAIN WAREHOUSE & REGIONAL INVENTORY YARDS',
  locationsSubtitle:
    'Operated from our Mmamashia Main Warehouse with regional equipment inventory in Kang, Francistown, Palapye, and Oodi so Botswana’s farmers can inspect and collect machinery closer to their lands.',

  reviewsBadge: 'Customer Reviews & Feedback',
  reviewsTitle: 'BOTSWANA CUSTOMER REVIEWS',
  reviewsSubtitle:
    'Have you bought machinery, implements, or spare parts from RY AGRI Botswana? Share your honest feedback below for fellow farmers across Botswana.',

  faqBadge: 'Knowledge Base & FAQ',
  faqTitle: 'FREQUENTLY ASKED QUESTIONS',
  faqSubtitle:
    'Everything you need to know about purchasing agricultural machinery, funding documentation, warranty, and field delivery in Botswana.',
  faqs: FAQS.map((f): SiteFaqItem => ({ ...f })),

  contactBadge: 'Direct Dealership Enquiries & Quotations',
  contactTitle: 'REQUEST OFFICIAL QUOTE OR PRO-FORMA INVOICE',
  contactSubtitle:
    'Submit your enquiry directly to a sales consultant or our General Quotation Desk. Our team will prepare your official BWP quotation and deliver it to your email or WhatsApp. Cash buyers as well as customers funded by CEDA, NDB, and commercial banks are welcome.',
  fundingBadgeText: 'CEDA, NDB & Bank-Funded Customers Welcome',

  footerAboutText:
    'One-stop service of agricultural machinery. Botswana’s dedicated supplier of tractors, combine harvesters, planters, balers, boom sprayers, hammer mills, and water pumps — supported by mobile field units.',
  footerLineupSummary:
    'Mmamashia Main Warehouse • Kang, Botswana • Francistown, Botswana • Palapye, Botswana • Oodi, Botswana • 4WD & walking tractors • Pro-forma invoices for CEDA, NDB & bank buyers • Disc ploughs • Precision grain planters • Crop sprayers • Round balers & hammer mills • Water pumps.',
  footerCopyrightText:
    '© 2026 RY AGRI Botswana. All Rights Reserved. No 4, Lot 28, Mmamashia, Botswana.',
};

export function resolveSiteSettings(partial?: Partial<SiteSettings> | null): Required<
  Omit<SiteSettings, 'updatedAt' | 'updatedBy'>
> &
  Pick<SiteSettings, 'updatedAt' | 'updatedBy'> {
  const s = partial || {};
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...s,
    heroBackgroundUrl: s.heroBackgroundUrl || DEFAULT_SITE_SETTINGS.heroBackgroundUrl,
    serviceCards:
      Array.isArray(s.serviceCards) && s.serviceCards.length > 0
        ? s.serviceCards
        : DEFAULT_SITE_SETTINGS.serviceCards,
    faqs: Array.isArray(s.faqs) ? s.faqs : DEFAULT_SITE_SETTINGS.faqs,
    updatedAt: s.updatedAt,
    updatedBy: s.updatedBy,
  };
}
