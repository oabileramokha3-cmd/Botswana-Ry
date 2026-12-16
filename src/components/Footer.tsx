import React from 'react';
import {
  Phone,
  MapPin,
  Mail,
  ShieldCheck,
  ArrowUp,
  MessageCircle,
  Truck,
  Clock,
  Facebook,
  Globe,
  Lock,
} from 'lucide-react';
import { RY_AGRI_CONTACT, buildWhatsAppUrl } from '../utils/contact';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenQuickQuote: () => void;
  onOpenPortal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenQuickQuote,
  onOpenPortal,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#07080a] text-white border-t border-[#1c1f28] text-xs">
      {/* Top Banner with Direct Sales & WhatsApp */}
      <div className="bg-[#1c0808] border-b border-[#3d1212] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <span className="font-bold text-white uppercase tracking-wider text-xs block">
                {RY_AGRI_CONTACT.companyName} &middot; Direct Machinery &amp; Parts Desk
              </span>
              <span className="text-[11px] text-gray-300">
                Mmamashia HQ ({RY_AGRI_CONTACT.phoneDisplay}) &middot; WhatsApp: {RY_AGRI_CONTACT.whatsappDisplay} &middot; Harvest Hotline: +267 71 889 900
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onOpenQuickQuote}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              Request Pro-Forma Invoice
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="tabular-nums">WhatsApp {RY_AGRI_CONTACT.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 px-1.5 py-1 rounded-full bg-white flex items-center justify-center border border-red-500/40 shadow-md">
                <img
                  src={RY_AGRI_CONTACT.logoUrl}
                  alt="RY AGRI Botswana Logo"
                  className="h-full w-auto object-contain rounded-full"
                />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">RY AGRI</span>
                <span className="text-xs uppercase tracking-widest font-bold text-red-500 block">
                  BOTSWANA
                </span>
              </div>
            </div>

            <p className="text-gray-400 leading-relaxed text-xs">
              {RY_AGRI_CONTACT.tagline}. Botswana’s dedicated supplier of tractors, combine harvesters, planters, balers, boom sprayers, hammer mills, and water pumps — supported by mobile field units.
            </p>

            <div className="pt-2 text-[11px] text-gray-400 space-y-1.5">
              <div className="flex items-center gap-1.5 text-gray-300">
                <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
                <span>CEDA, NDB &amp; Bank-Funded Customers Welcome</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Truck className="w-4 h-4 text-red-500 shrink-0" />
                <span>Lowbed Delivery to All Lands &amp; Cattle Posts</span>
              </div>
              <a
                href={RY_AGRI_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors pt-1"
              >
                <Facebook className="w-4 h-4 shrink-0" />
                <span>Follow RY AGRI Botswana on Facebook</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Machinery Lineup
            </h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  4WD Heavy Tractors
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Disc Ploughs &amp; Harrows
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Pneumatic Planters
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Boom Sprayers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Combine Harvesters
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Round Balers &amp; Trailers
                </button>
              </li>
            </ul>
          </div>

          {/* Farmer Resources */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Sales &amp; Customer Support
            </h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button type="button" onClick={() => onNavigate('sales-team')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Meet Our Sales Team
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Bank, CEDA &amp; NDB Pro-Formas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('service-parts')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Mobile Field Service Booking
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('service-parts')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Genuine Spare Parts Orders
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('locations')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Warehouses &amp; Inventory Yards
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('faq')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Botswana Tractor Tax &amp; Customs
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Direct */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Mmamashia Head Office
            </h4>
            <div className="space-y-2 text-gray-400 text-xs">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{RY_AGRI_CONTACT.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <a href={RY_AGRI_CONTACT.phoneHref} className="hover:text-white tabular-nums">
                  {RY_AGRI_CONTACT.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-emerald-200 font-semibold tabular-nums"
                >
                  WhatsApp: {RY_AGRI_CONTACT.whatsappDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <a href={RY_AGRI_CONTACT.emailHref} className="hover:text-white">
                  {RY_AGRI_CONTACT.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-red-500 shrink-0" />
                <a
                  href={RY_AGRI_CONTACT.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {RY_AGRI_CONTACT.websiteDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500 shrink-0" />
                <span>{RY_AGRI_CONTACT.hours}</span>
              </p>
            </div>
          </div>
        </div>

        {/* SEO Breadcrumbs / Tag Cloud */}
        <div className="mt-12 pt-6 border-t border-[#181a23] text-[11px] text-gray-500">
          <p className="mb-2">
            <strong className="text-gray-400">RY AGRI Botswana Locations &amp; Lineup:</strong> Mmamashia Main Warehouse &bull; Kang, Botswana &bull; Francistown, Botswana &bull; Palapye, Botswana &bull; 4WD &amp; walking tractors &bull; Pro-forma invoices for CEDA, NDB &amp; bank buyers &bull; Disc ploughs &bull; Precision grain planters &bull; Crop sprayers &bull; Round balers &amp; hammer mills &bull; Water pumps.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-[#181a23] flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500 text-[11px]">
          <div>
            &copy; {new Date().getFullYear()} {RY_AGRI_CONTACT.companyName}. All Rights Reserved. {RY_AGRI_CONTACT.address}.
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenPortal}
              className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin &amp; Staff Portal</span>
            </button>
            <span className="text-gray-700" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
