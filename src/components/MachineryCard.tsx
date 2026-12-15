import React from 'react';
import { 
  Check, 
  Plus, 
  MapPin, 
  Gauge, 
  ShieldCheck, 
  ArrowUpRight, 
  FileText,
  Scale,
  Sparkles
} from 'lucide-react';
import { MachineryItem } from '../types';

interface MachineryCardProps {
  item: MachineryItem;
  onSelect: (item: MachineryItem) => void;
  onInquire: (item: MachineryItem) => void;
  isCompared: boolean;
  onToggleCompare: (item: MachineryItem) => void;
}

export const MachineryCard: React.FC<MachineryCardProps> = ({
  item,
  onSelect,
  onInquire,
  isCompared,
  onToggleCompare,
}) => {
  // Format Botswana Pula
  const formatPula = (amount: number) => {
    return `P ${amount.toLocaleString('en-US')}`;
  };

  // Rough estimation of monthly CEDA payment (5.75% over 5 years, 15% deposit)
  const estimateMonthlyCeda = (price: number) => {
    const principal = price * 0.85;
    const monthlyRate = 0.0575 / 12;
    const months = 60;
    const monthly = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(monthly);
  };

  return (
    <div className="group bg-[#0e1015] border border-[#232734] hover:border-red-600/60 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-red-950/20">
      <div>
        {/* Image Container */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#151720]">
          <img
            src={item.images[0]}
            alt={item.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1015] via-transparent to-black/30"></div>

          {/* Condition & Stock Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${
              item.condition === 'Brand New'
                ? 'bg-red-900/90 text-white border-red-700 shadow-sm'
                : 'bg-amber-950/90 text-amber-300 border-amber-700 shadow-sm'
            }`}>
              {item.condition}
            </span>

            <span className="text-[11px] font-medium px-2 py-1 rounded-md bg-black/75 backdrop-blur-md text-emerald-400 border border-emerald-900/60">
              {item.stockStatus}
            </span>
          </div>

          {/* Compare Toggle Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(item);
            }}
            className={`absolute top-3 right-3 z-10 p-2 rounded-lg backdrop-blur-md text-xs font-semibold flex items-center gap-1 transition-all ${
              isCompared
                ? 'bg-red-600 text-white border border-red-400 shadow-md'
                : 'bg-black/60 text-gray-300 hover:text-white border border-white/10 hover:bg-black/80'
            }`}
            title={isCompared ? 'Remove from Comparison' : 'Add to Comparison'}
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">
              {isCompared ? 'Comparing' : 'Compare'}
            </span>
          </button>

          {/* Horsepower / Capacity Tag on Bottom-Left */}
          {(item.hpRating || item.workingWidth || item.capacity) && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="bg-[#090a0d]/90 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded border border-[#2b3040]">
                {item.hpRating ? `${item.hpRating} HORSEPOWER` : item.workingWidth ? `Width: ${item.workingWidth}` : item.capacity}
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5 space-y-3">
          {/* Category & Model Code */}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className="uppercase tracking-wider font-semibold text-red-400">
              {item.categoryLabel}
            </span>
            <span>Model: {item.model}</span>
          </div>

          {/* Machine Title */}
          <h3 
            onClick={() => onSelect(item)}
            className="text-base sm:text-lg font-bold text-white hover:text-red-400 transition-colors cursor-pointer leading-snug line-clamp-1"
          >
            {item.name}
          </h3>

          {/* Short description */}
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {item.shortDescription}
          </p>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-gray-300 border-t border-[#1e222e]">
            {item.specs.engine && (
              <div className="truncate">
                <span className="text-gray-500">Engine: </span>
                <span className="text-white font-medium">{item.specs.cylinders} Cyl / {item.specs.displacement || 'Diesel'}</span>
              </div>
            )}
            {item.specs.transmission && (
              <div className="truncate">
                <span className="text-gray-500">Trans: </span>
                <span className="text-white font-medium">{item.specs.gears || 'PowerShift'}</span>
              </div>
            )}
            {item.hpRequired && (
              <div className="truncate">
                <span className="text-gray-500">Req. HP: </span>
                <span className="text-white font-medium">{item.hpRequired}</span>
              </div>
            )}
            {item.specs.discsOrShanks && (
              <div className="truncate">
                <span className="text-gray-500">Config: </span>
                <span className="text-white font-medium">{item.specs.discsOrShanks}</span>
              </div>
            )}
            {item.specs.warranty && (
              <div className="col-span-2 truncate flex items-center gap-1 text-red-300">
                <ShieldCheck className="w-3 h-3 text-red-500 shrink-0" />
                <span>{item.specs.warranty}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer / Pricing & Actions */}
      <div className="p-4 sm:p-5 pt-0">
        <div className="pt-3 border-t border-[#1e222e] flex items-baseline justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              Dealership Price (BWP)
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-white">
              {formatPula(item.priceBWP)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] text-gray-400">Est. CEDA / NDB</div>
            <div className="text-xs font-semibold text-emerald-400">
              ~{formatPula(estimateMonthlyCeda(item.priceBWP))}/mo
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSelect(item)}
            className="py-2.5 px-3 rounded-lg bg-[#181a24] hover:bg-[#232736] text-white text-xs font-semibold border border-[#2b3042] transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Full Specs</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
          </button>

          <button
            onClick={() => onInquire(item)}
            className="py-2.5 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm shadow-red-950/40"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Request Quote</span>
          </button>
        </div>
      </div>
    </div>
  );
};
