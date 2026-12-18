import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Wrench,
  Award,
  MapPin,
  FileCheck,
  Search,
  CheckCircle2,
  MessageCircle,
  Facebook,
} from 'lucide-react';
import { MachineryCategory, type SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface HeroProps {
  heroBackgroundUrl?: string;
  siteSettings?: SiteSettings;
  onSearchSubmit: (query: string, category: MachineryCategory) => void;
  onExploreClick: () => void;
  onQuoteClick: () => void;
}

const HERO_SPECIALTY_LINES = [
  '4WD Tractors (50HP – 140HP) Built for Botswana Heavy Soils',
  'Stocked Across Mmamashia HQ, Kang, Francistown, Palapye & Oodi',
  'Official BWP Pro-Forma Invoices for Cash, Bank, CEDA & NDB Buyers',
  'Direct Field Calibration, Parts Dispatch & Mobile Mechanics Nationwide',
];

export const Hero: React.FC<HeroProps> = ({
  heroBackgroundUrl,
  siteSettings,
  onSearchSubmit,
  onExploreClick,
  onQuoteClick,
}) => {
  const [quickQuery, setQuickQuery] = React.useState('');
  const [quickCat, setQuickCat] = React.useState<MachineryCategory>('all');
  const [specialtyIndex, setSpecialtyIndex] = React.useState(0);
  const settings = resolveSiteSettings(siteSettings);
  const activeHeroImage = heroBackgroundUrl || settings.heroBackgroundUrl;
  const whatsappHref = buildWhatsAppUrl(undefined, settings.whatsappDisplay);

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setSpecialtyIndex((prev) => (prev + 1) % HERO_SPECIALTY_LINES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(quickQuery, quickCat);
  };

  return (
    <section className="relative overflow-hidden bg-[#090a0d] border-b border-[#212530]">
      {/* Background with dark overlay & subtle gradient vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src={activeHeroImage}
          alt={`${settings.companyName} agricultural machinery in Botswana`}
          className="w-full h-full object-cover object-center opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/85 to-[#090a0d]/35"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#090a0d] via-transparent to-[#090a0d]/60"></div>
        {/* Subtle red ambient glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Main Hero Copy */}
          <div className="lg:col-span-8 space-y-6">
            {/* Official Brand Lockup & Tagline */}
            <div className="animate-text-reveal flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wide text-red-300">
              <div className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                <img
                  src={settings.logoUrl}
                  alt={settings.companyName}
                  className="h-7 w-auto rounded-full bg-white p-0.5 shrink-0"
                />
                <span>{settings.companyName}</span>
              </div>
              {settings.tagline && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-red-500">&middot;</span>
                  <span className="text-gray-300">{settings.tagline}</span>
                </>
              )}
            </div>

            {/* Main Headline */}
            <h1 className="animate-text-delay-1 text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] font-heading [text-wrap:balance]">
              {settings.heroHeadlinePrefix}{' '}
              <span className="animate-gradient-text text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-200 to-red-600">
                {settings.heroHeadlineHighlight}
              </span>
              {settings.heroHeadlineSuffix && (
                <>
                  <br />
                  {settings.heroHeadlineSuffix}
                </>
              )}
            </h1>

            {/* Animated Rotating Specialty Line */}
            <div className="animate-text-delay-2 flex items-center gap-2 text-xs sm:text-sm font-semibold text-red-300/95 min-h-[1.5rem]">
              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 animate-pulse" aria-hidden="true" />
              <span key={specialtyIndex} className="animate-headline-swap tracking-wide">
                {HERO_SPECIALTY_LINES[specialtyIndex]}
              </span>
            </div>

            {/* Sub-headline */}
            <p className="animate-text-delay-2 text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
              {settings.heroDescription}
            </p>

            {/* CTAs */}
            <div className="animate-text-delay-3 flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={onExploreClick}
                className="w-full sm:w-auto px-5 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 transition-all cursor-pointer hover:translate-y-[-1px] active:translate-y-[1px] whitespace-nowrap"
              >
                <span>View Inventory</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="tabular-nums">WhatsApp {settings.whatsappDisplay}</span>
              </a>

              <button
                type="button"
                onClick={onQuoteClick}
                className="w-full sm:w-auto px-4 py-3 rounded-lg bg-[#161821] hover:bg-[#1f222d] text-white border border-[#2b303d] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileCheck className="w-4 h-4 text-red-400" />
                <span>Request Official Quote</span>
              </button>

              {settings.catalogPdfUrl && (
                <a
                  href={settings.catalogPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-4 py-3 rounded-lg bg-[#11131b] hover:bg-[#1b1f2c] text-gray-200 hover:text-white border border-[#2a3040] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>2026 PDF Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5 text-red-400" />
                </a>
              )}
            </div>

            {/* Key Value Propositions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#1e222d] text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Mmamashia Main Warehouse</div>
                  <div className="text-gray-400 text-[11px]">Kang, F/town, Palapye &amp; Oodi</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Wrench className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Mobile Field Service</div>
                  <div className="text-gray-400 text-[11px]">Direct to farm gate</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">CEDA &amp; NDB Welcome</div>
                  <div className="text-gray-400 text-[11px]">Official BWP quotations</div>
                </div>
              </div>

              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 group"
                >
                  <Facebook className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white group-hover:text-blue-300 transition-colors">13.8K+ Farmers</div>
                    <div className="text-gray-400 text-[11px]">Follow {settings.companyName}</div>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Quick Search Widget on Hero */}
          <div className="lg:col-span-4">
            <div className="bg-[#12141a]/95 border border-[#262b37] rounded-2xl p-5 shadow-2xl relative backdrop-blur-md">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#202430]">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-bold text-white uppercase tracking-wider">
                    Quick Machinery Finder
                  </span>
                </div>
                <span className="text-[10px] text-gray-400 bg-[#1b1e28] px-2 py-0.5 rounded border border-[#2a2f3d]">
                  Botswana Stock
                </span>
              </div>

              <form onSubmit={handleHeroSearch} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Equipment Keyword / Model
                  </label>
                  <input
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="e.g. RN904, DH-20, TB754, Baler, XN08..."
                    className="w-full bg-[#0a0b0f] border border-[#2d3240] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Equipment Category
                  </label>
                  <select
                    value={quickCat}
                    onChange={(e) => setQuickCat(e.target.value as MachineryCategory)}
                    className="w-full bg-[#0a0b0f] border border-[#2d3240] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                  >
                    <option value="all">All Machinery &amp; Implements</option>
                    <option value="tractors">4WD &amp; Walking Tractors</option>
                    <option value="loaders">Wheel Loaders &amp; Mini Excavators</option>
                    <option value="tillage">Disc Ploughs, Harrows &amp; Tillage</option>
                    <option value="planting">Planters, Drills &amp; Transplanters</option>
                    <option value="sprayers">Boom Sprayers &amp; Spreaders</option>
                    <option value="harvesting">Harvesters, Mowers &amp; Balers</option>
                    <option value="trailers">Trailers, Engines &amp; Pumps</option>
                    <option value="feed">Hammer Mills, Mixers &amp; Threshers</option>
                  </select>
                </div>

                <div className="bg-[#181a23] p-3 rounded-lg border border-[#232734] text-xs text-gray-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-gray-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mmamashia Main Warehouse, Kang, F/town, Palapye &amp; Oodi</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Free Field Calibration with Every Delivery</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-md shadow-red-950/50 transition-all cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Inventory</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
