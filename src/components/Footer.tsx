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
  Heart
} from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenQuickQuote: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenQuickQuote }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#07080a] text-white border-t border-[#1c1f28] text-xs">
      {/* Top Banner with Emergency Harvest & Hotline */}
      <div className="bg-[#1c0808] border-b border-[#3d1212] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            <div>
              <span className="font-bold text-white uppercase tracking-wider text-xs block">
                Botswana Harvest Season 24/7 Breakdown Hotline
              </span>
              <span className="text-[11px] text-gray-300">
                Pandamatenga, Barolong, Ghanzi, Tuli Block Rapid Response: +267 71 889 900
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenQuickQuote}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer"
            >
              Request Pro-Forma Invoice
            </button>
            <a
              href="https://wa.me/26772345678"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-[#202534] hover:bg-[#2d3448] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp Us</span>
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
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#dc2626] to-[#7f1d1d] flex items-center justify-center font-display text-2xl font-bold text-white border border-red-500/30">
                RY
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">RY AGRI</span>
                <span className="text-xs uppercase tracking-widest font-bold text-red-500 block">
                  BOTSWANA
                </span>
              </div>
            </div>

            <p className="text-gray-400 leading-relaxed text-xs">
              Botswana’s dedicated supplier of high-performance agricultural tractors, tillage implements, planters, crop sprayers, and harvesting machinery. Built for tough Southern African soil, supported by mobile field units.
            </p>

            <div className="pt-2 text-[11px] text-gray-400 space-y-1">
              <div className="flex items-center gap-1.5 text-gray-300">
                <ShieldCheck className="w-4 h-4 text-red-500" />
                <span>CEDA &amp; NDB Accredited Machinery Vendor</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Truck className="w-4 h-4 text-red-500" />
                <span>Lowbed Delivery to All Lands &amp; Cattle Posts</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Machinery Lineup
            </h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  4WD Heavy Tractors
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Disc Ploughs &amp; Harrows
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Pneumatic Planters
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Boom Sprayers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Combine Harvesters
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inventory')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Round Balers &amp; Trailers
                </button>
              </li>
            </ul>
          </div>

          {/* Farmer Resources */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Farmer Services &amp; Financing
            </h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => onNavigate('finance')} className="hover:text-red-400 transition-colors cursor-pointer">
                  CEDA Agri-Business Loan Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('finance')} className="hover:text-red-400 transition-colors cursor-pointer">
                  NDB Asset Finance Pro-Formas
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('service-parts')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Mobile Field Service Booking
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('service-parts')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Genuine Spare Parts Orders
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Botswana Tractor Tax &amp; Customs
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Direct */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Gaborone Central Office
            </h4>
            <div className="space-y-2 text-gray-400 text-xs">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>Plot 20562, Gaborone West Industrial, Gaborone, Botswana</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <a href="tel:+2673951200" className="hover:text-white">+267 395 1200</a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <a href="mailto:sales@ryagri-botswana.co.bw" className="hover:text-white">
                  sales@ryagri-botswana.co.bw
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500 shrink-0" />
                <span>Mon-Fri: 07:30 - 17:00 | Sat: 08:00 - 13:00</span>
              </p>
            </div>
          </div>
        </div>

        {/* SEO Breadcrumbs / Tag Cloud */}
        <div className="mt-12 pt-6 border-t border-[#181a23] text-[11px] text-gray-500">
          <p className="mb-2">
            <strong className="text-gray-400">RY AGRI Botswana Machinery Categories:</strong> Tractors for sale in Botswana &bull; Pandamatenga heavy commercial tractors &bull; CEDA farming loan tractor quotes &bull; Disc ploughs Botswana &bull; Precision grain planters Gaborone &bull; Annovi Reverberi crop sprayers &bull; Round balers Ghanzi &bull; 8-tonne tipping farm trailers &bull; NDB agricultural implements &bull; Agro mechanization Botswana.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-[#181a23] flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500 text-[11px]">
          <div>
            &copy; {new Date().getFullYear()} RY AGRI Botswana (Pty) Ltd. All Rights Reserved. Registered Agricultural Machinery Dealer.
          </div>

          <div className="flex items-center gap-4">
            <button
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
