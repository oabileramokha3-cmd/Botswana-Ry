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
  Sparkles
} from 'lucide-react';
import { MachineryCategory } from '../types';

interface HeroProps {
  onSearchSubmit: (query: string, category: MachineryCategory) => void;
  onExploreClick: () => void;
  onFinanceClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onSearchSubmit,
  onExploreClick,
  onFinanceClick,
}) => {
  const [quickQuery, setQuickQuery] = React.useState('');
  const [quickCat, setQuickCat] = React.useState<MachineryCategory>('all');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(quickQuery, quickCat);
  };

  return (
    <section className="relative overflow-hidden bg-[#090a0d] border-b border-[#212530]">
      {/* Background with dark overlay & subtle gradient vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=2000&q=85"
          alt="Modern heavy tractor working Botswana farmland"
          className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/90 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#090a0d] via-transparent to-[#090a0d]/60"></div>
        {/* Subtle red ambient glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Main Hero Copy */}
          <div className="lg:col-span-8 space-y-6">
            {/* Dealer Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#1d1212] border border-red-900/60 text-red-400 text-xs font-semibold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              RY AGRI BOTSWANA &middot; OFFICIAL AGRICULTURAL EQUIPMENT
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] font-heading">
              BUILT FOR <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-rose-400">BOTSWANA’S EARTH.</span>
              <br />
              POWERED BY RY AGRI.
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
              Equipping Botswana’s commercial and communal farmers with high-torque tractors, heavy disc ploughs, precision planters, boom sprayers, and combine harvesters. Complete with on-farm mobile servicing and CEDA &amp; NDB finance readiness.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onExploreClick}
                className="px-6 py-3.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-sm tracking-wide flex items-center gap-2 shadow-lg shadow-red-950/60 transition-all cursor-pointer hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                <span>View Machinery Inventory</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onFinanceClick}
                className="px-5 py-3.5 rounded-lg bg-[#161821] hover:bg-[#1f222d] text-white border border-[#2b303d] font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileCheck className="w-4 h-4 text-red-400" />
                <span>CEDA &amp; NDB Finance Calculator</span>
              </button>
            </div>

            {/* Key Value Propositions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#1e222d] text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">2-Year Warranty</div>
                  <div className="text-gray-400 text-[11px]">Comprehensive coverage</div>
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
                  <div className="font-bold text-white">CEDA &amp; NDB Approved</div>
                  <div className="text-gray-400 text-[11px]">Pro-forma documentation</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Strategic Depots</div>
                  <div className="text-gray-400 text-[11px]">Gaborone &amp; Pandamatenga</div>
                </div>
              </div>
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
                    placeholder="e.g. 185HP, Disc Plough, Planter, Baler..."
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
                    <option value="tractors">4WD Heavy &amp; Utility Tractors</option>
                    <option value="tillage">Disc Ploughs &amp; Offset Harrows</option>
                    <option value="planting">Precision Planters &amp; Seeders</option>
                    <option value="sprayers">Trailed &amp; Mounted Boom Sprayers</option>
                    <option value="harvesting">Combine Harvesters &amp; Balers</option>
                    <option value="trailers">Hydraulic Tipper Trailers</option>
                    <option value="feed">Feed Grinders &amp; Hammer Mills</option>
                  </select>
                </div>

                <div className="bg-[#181a23] p-3 rounded-lg border border-[#232734] text-xs text-gray-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-gray-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>In-Stock in Gaborone &amp; Pandamatenga</span>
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
