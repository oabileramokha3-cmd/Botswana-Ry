import React from 'react';
import {
  ShieldCheck,
  ArrowUpRight,
  FileText,
  Scale,
} from 'lucide-react';
import type { MachineryItem } from '../types';
import {
  formatMachineryPrice,
  isPriceOnRequest,
  isStudioCutout,
} from '../utils/media';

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
  const estimateMonthlyCeda = (price: number) => {
    const principal = price * 0.85;
    const monthlyRate = 0.0575 / 12;
    const months = 60;
    const monthly =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(monthly);
  };

  const coverUrl = item.images[0] || '';
  const cutout = isStudioCutout(coverUrl);
  const priceOnRequest = isPriceOnRequest(item);

  const previewRows = (item.specRows || []).slice(0, 2);

  return (
    <div className="group bg-[#0e1015] border border-[#232734] hover:border-red-600/60 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-red-950/20">
      <div>
        {/* Image Container */}
        <div
          onClick={() => onSelect(item)}
          className={`relative aspect-[16/10] overflow-hidden cursor-pointer ${
            cutout ? 'bg-white' : 'bg-[#151720]'
          }`}
        >
          <img
            src={coverUrl}
            alt={item.name}
            className={
              cutout
                ? 'w-full h-full object-contain p-3 sm:p-4 group-hover:scale-105 transition-transform duration-500'
                : 'w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500'
            }
            loading="lazy"
          />
          {!cutout && (
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e1015] via-transparent to-black/30 pointer-events-none" />
          )}

          {/* Condition & Stock Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 max-w-[70%]">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${
                item.condition === 'Brand New'
                  ? 'bg-red-900/95 text-white border-red-700 shadow-sm'
                  : 'bg-amber-950/95 text-amber-300 border-amber-700 shadow-sm'
              }`}
            >
              {item.condition}
            </span>

            <span className="text-[11px] font-medium px-2 py-1 rounded-md bg-black/80 backdrop-blur-md text-emerald-400 border border-emerald-900/60">
              {item.stockStatus}
            </span>
          </div>

          {/* Compare Toggle Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(item);
            }}
            className={`absolute top-3 right-3 z-10 p-2 rounded-lg backdrop-blur-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              isCompared
                ? 'bg-red-600 text-white border border-red-400 shadow-md'
                : 'bg-black/70 text-gray-200 hover:text-white border border-white/15 hover:bg-black/85'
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
            <div className="absolute bottom-2.5 left-3 z-10">
              <span className="bg-[#090a0d]/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded border border-[#2b3040] shadow-sm">
                {item.hpRating
                  ? `${item.hpRating} HP`
                  : item.workingWidth
                    ? `Width: ${item.workingWidth}`
                    : item.capacity}
              </span>
            </div>
          )}

          {item.variants && item.variants.length > 1 && (
            <div className="absolute bottom-2.5 right-3 z-10">
              <span className="bg-red-700/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                {item.variants.length} Models
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5 space-y-3">
          {/* Category & Model Code */}
          <div className="flex items-center justify-between gap-2 text-xs text-gray-400">
            <span className="uppercase tracking-wider font-semibold text-red-400 truncate">
              {item.categoryLabel}
            </span>
            <span className="truncate font-mono text-[11px] text-gray-300">
              {item.model}
            </span>
          </div>

          {/* Machine Title */}
          <h3
            onClick={() => onSelect(item)}
            className="text-base sm:text-lg font-bold text-white hover:text-red-400 transition-colors cursor-pointer leading-snug line-clamp-2"
          >
            {item.name}
          </h3>

          {/* Short description */}
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {item.shortDescription}
          </p>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-gray-300 border-t border-[#1e222e]">
            {previewRows.length > 0 ? (
              previewRows.map((row, idx) => (
                <div key={idx} className="truncate">
                  <span className="text-gray-500">{row.label}: </span>
                  <span className="text-white font-medium">{row.value}</span>
                </div>
              ))
            ) : (
              <>
                {item.specs.engine && (
                  <div className="truncate">
                    <span className="text-gray-500">Engine: </span>
                    <span className="text-white font-medium">
                      {item.specs.cylinders
                        ? `${item.specs.cylinders} Cyl / ${item.specs.displacement || 'Diesel'}`
                        : item.specs.engine}
                    </span>
                  </div>
                )}
                {item.specs.transmission && (
                  <div className="truncate">
                    <span className="text-gray-500">Trans: </span>
                    <span className="text-white font-medium">
                      {item.specs.gears || item.specs.transmission}
                    </span>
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
              </>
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
        <div className="pt-3 border-t border-[#1e222e] flex items-baseline justify-between gap-2 mb-3">
          {priceOnRequest ? (
            <>
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Official Quotation (BWP)
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white">
                  Price on Request
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-gray-400">Funded Buyers Accepted</div>
                <div className="text-xs font-semibold text-emerald-400">
                  Cash, Bank, CEDA &amp; NDB
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Dealership Price (BWP)
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  {formatMachineryPrice(item)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-gray-400">Est. Asset Finance</div>
                <div className="text-xs font-semibold text-emerald-400 tabular-nums">
                  ~P {estimateMonthlyCeda(item.priceBWP).toLocaleString('en-US')}/mo
                </div>
              </div>
            </>
          )}
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="py-2.5 px-3 rounded-lg bg-[#181a24] hover:bg-[#232736] text-white text-xs font-semibold border border-[#2b3042] transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Full Specs</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
          </button>

          <button
            type="button"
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
