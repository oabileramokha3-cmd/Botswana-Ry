export const RY_AGRI_CONTACT = {
  companyName: 'RY AGRI Botswana',
  tagline: 'One-stop service of agricultural machinery',
  category: 'Agricultural Machinery & Farming Implements',
  logoUrl: '/assets/aistudio/Red_and_White_RYACRI_Oval_Logo_1171a033.png',
  address: 'No 4, Lot 28, Mmamashia, Botswana',
  shortAddress: 'Lot 28, Mmamashia, Gaborone',
  whatsappDisplay: '+267 74 448 655',
  whatsappDigits: '26774448655',
  phoneDisplay: '+267 396 0357',
  phoneHref: 'tel:+2673960357',
  whatsappPhoneHref: 'tel:+26774448655',
  email: 'Adminbw@ryagri.com',
  emailHref: 'mailto:Adminbw@ryagri.com',
  website: 'https://www.ryagri.com',
  websiteDisplay: 'ryagri.com',
  catalogPdfUrl: '/assets/RYAGRI_Product_Catalog_May_2026.pdf',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61558207034294',
  hours: 'Mon - Fri: 07:30 - 17:00 | Sat: 08:00 - 13:00',
} as const;

export function formatWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 8) {
    return `267${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  message: string = 'Hello RY AGRI Botswana, I would like to inquire about agricultural machinery.',
  phone: string = RY_AGRI_CONTACT.whatsappDisplay
): string {
  const digits = formatWhatsAppDigits(phone);
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmedMessage)}`;
}
