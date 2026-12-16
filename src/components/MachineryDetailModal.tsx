import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Printer,
  Scale,
  ExternalLink,
} from 'lucide-react';
import type { MachineryItem } from '../types';
import { RY_AGRI_CONTACT } from '../utils/contact';
import {
  formatMachineryPrice,
  isPriceOnRequest,
  isStudioCutout,
} from '../utils/media';

interface MachineryDetailModalProps {
  item: MachineryItem | null;
  onClose: () => void;
  onInquire: (item: MachineryItem) => void;
  onToggleCompare: (item: MachineryItem) => void;
  isCompared: boolean;
}

export const MachineryDetailModal: React.FC<MachineryDetailModalProps> = ({
  item,
  onClose,
  onInquire,
  onToggleCompare,
  isCompared,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [item?.id]);

  const variantSpecKeys = useMemo(() => {
    if (!item?.variants || item.variants.length === 0) return [];
    const seen = new Set<string>();
    const keys: string[] = [];
    for (const variant of item.variants) {
      for (const k of Object.keys(variant.specs || {})) {
        if (!seen.has(k)) {
          seen.add(k);
          keys.push(k);
        }
      }
    }
    return keys;
  }, [item]);

  if (!item) return null;

  const activeImg = item.images[activeImageIdx] || item.images[0] || '';
  const activeIsCutout = isStudioCutout(activeImg);
  const priceOnRequest = isPriceOnRequest(item);

  const legacySpecEntries: { label: string; value: string }[] = [];
  if (item.specs.engine) legacySpecEntries.push({ label: 'Engine Type', value: item.specs.engine });
  if (item.specs.cylinders) {
    legacySpecEntries.push({
      label: 'Cylinders / Cooling',
      value: `${item.specs.cylinders} Cylinders`,
    });
  }
  if (item.specs.displacement) {
    legacySpecEntries.push({ label: 'Displacement', value: item.specs.displacement });
  }
  if (item.specs.transmission) {
    legacySpecEntries.push({ label: 'Transmission', value: item.specs.transmission });
  }
  if (item.specs.gears) {
    legacySpecEntries.push({ label: 'Gears & Speeds', value: item.specs.gears });
  }
  if (item.specs.hydraulics) {
    legacySpecEntries.push({ label: 'Hydraulic Flow', value: item.specs.hydraulics });
  }
  if (item.specs.pto) {
    legacySpecEntries.push({ label: 'PTO Speeds', value: item.specs.pto });
  }
  if (item.specs.liftCapacity) {
    legacySpecEntries.push({ label: '3-Point Lift Capacity', value: item.specs.liftCapacity });
  }
  if (item.specs.fuelTankCapacity) {
    legacySpecEntries.push({ label: 'Fuel Tank', value: item.specs.fuelTankCapacity });
  }
  if (item.specs.weightKg) {
    legacySpecEntries.push({
      label: 'Operating Weight',
      value: `${item.specs.weightKg.toLocaleString()} kg`,
    });
  }
  if (item.specs.discsOrShanks) {
    legacySpecEntries.push({ label: 'Configuration', value: item.specs.discsOrShanks });
  }
  if (item.specs.workingWidth) {
    legacySpecEntries.push({ label: 'Working Width', value: item.specs.workingWidth });
  }
  if (item.specs.dimensions) {
    legacySpecEntries.push({ label: 'Dimensions', value: item.specs.dimensions });
  }

  const combinedSpecRows = [
    ...(item.specRows || []),
    ...legacySpecEntries.filter(
      (legacy) =>
        !(item.specRows || []).some(
          (row) => row.label.toLowerCase() === legacy.label.toLowerCase()
        )
    ),
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#0e1016] border border-[#262b3a] rounded-2xl shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="bg-[#141722] border-b border-[#242938] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-xs uppercase font-extrabold tracking-wider text-red-400 bg-red-950/60 border border-red-800/80 px-2.5 py-1 rounded">
              {item.categoryLabel}
            </span>
            <span className="text-xs text-gray-400">
              Model: <span className="text-white font-semibold font-mono">{item.model}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={RY_AGRI_CONTACT.catalogPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b1f2b] hover:bg-[#242a3a] border border-[#2d3347] text-xs font-semibold text-gray-200 hover:text-white transition-colors"
            >
              <span>PDF Catalog</span>
              <ExternalLink className="w-3.5 h-3.5 text-red-400" />
            </a>
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 text-gray-400 hover:text-white hover:bg-[#1f2332] rounded-lg transition-colors cursor-pointer"
              title="Print Specification Sheet"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-[#1f2332] rounded-lg transition-colors cursor-pointer"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="max-h-[78vh] overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Top Title & Price Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#202534] pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs font-bold text-red-400 bg-red-950/40 px-2 py-0.5 rounded border border-red-900/50">
                  {item.condition}
                </span>
                <span className="text-xs text-emerald-400 font-medium">
                  &bull; {item.stockStatus}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {item.name}
              </h2>
              <p className="text-sm text-gray-300 mt-1 max-w-xl">{item.tagline}</p>
            </div>

            <div className="bg-[#151824] p-4 rounded-xl border border-[#272d3f] min-w-[220px] md:text-right">
              <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold block">
                {priceOnRequest ? 'Official Quotation (BWP)' : 'Dealership Price (BWP)'}
              </span>
              <span className="text-xl sm:text-2xl font-black text-white block mt-0.5">
                {formatMachineryPrice(item)}
              </span>
              <span className="text-xs text-emerald-400 font-semibold mt-0.5 block">
                Cash, Bank, CEDA &amp; NDB Pro-Formas
              </span>
            </div>
          </div>

          {/* Photo Gallery & Angle Switcher */}
          <div className="space-y-3">
            <div
              className={`relative aspect-[16/9] rounded-xl overflow-hidden border border-[#242938] ${
                activeIsCutout ? 'bg-white' : 'bg-[#151720]'
              }`}
            >
              <img
                src={activeImg}
                alt={item.name}
                className={
                  activeIsCutout
                    ? 'w-full h-full object-contain p-4 sm:p-6'
                    : 'w-full h-full object-cover object-center'
                }
              />
              <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs text-gray-200 border border-white/10">
                Photo {activeImageIdx + 1} of {item.images.length}
              </div>
            </div>

            {item.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {item.images.map((img, idx) => {
                  const thumbCutout = isStudioCutout(img);
                  return (
                    <button
                      type="button"
                      key={`${img}-${idx}`}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative w-24 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        thumbCutout ? 'bg-white' : 'bg-[#151720]'
                      } ${
                        activeImageIdx === idx
                          ? 'border-red-500 scale-95'
                          : 'border-[#262b3a] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className={
                          thumbCutout
                            ? 'w-full h-full object-contain p-1'
                            : 'w-full h-full object-cover'
                        }
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Overview & Suitability for Botswana Soil */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
              Botswana Field Engineering &amp; Overview
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed bg-[#13151f] p-4 rounded-xl border border-[#222736]">
              {item.overview}
            </p>
          </div>

          {/* Key Advantages */}
          {item.keyFeatures && item.keyFeatures.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
                Standard Commercial Equipment Features
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {item.keyFeatures.map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-[#141620] border border-[#222734] text-xs text-gray-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Multi-Variant Model Specification Table (from May 2026 Catalog) */}
          {item.variants && item.variants.length > 0 && variantSpecKeys.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
                Available Models &amp; Technical Specifications
              </h3>
              <div className="overflow-x-auto rounded-xl border border-[#262c3d] bg-[#12141c]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#181c28] border-b border-[#262c3d]">
                      <th className="py-3 px-4 font-bold text-gray-300 uppercase tracking-wider whitespace-nowrap">
                        Specification / Model
                      </th>
                      {item.variants.map((variant) => (
                        <th
                          key={variant.model}
                          className="py-3 px-4 font-extrabold text-red-400 font-mono whitespace-nowrap border-l border-[#222736]"
                        >
                          {variant.model}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2330]">
                    {variantSpecKeys.map((specKey) => (
                      <tr key={specKey} className="hover:bg-[#161923] transition-colors">
                        <td className="py-2.5 px-4 text-gray-400 font-medium whitespace-nowrap">
                          {specKey}
                        </td>
                        {item.variants!.map((variant) => (
                          <td
                            key={`${variant.model}-${specKey}`}
                            className="py-2.5 px-4 text-white font-medium border-l border-[#1e2330] whitespace-nowrap"
                          >
                            {variant.specs?.[specKey] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Summary Specification Matrix */}
          {(combinedSpecRows.length > 0 || item.specs.warranty) && (
            <div className="space-y-3">
              <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
                {item.variants && item.variants.length > 0
                  ? 'Additional Technical Notes & Warranty'
                  : 'Factory Technical Specification Matrix'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#262c3d] rounded-xl overflow-hidden border border-[#262c3d]">
                {combinedSpecRows.map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className="bg-[#12141c] p-3 text-xs flex justify-between gap-3"
                  >
                    <span className="text-gray-400">{row.label}</span>
                    <span className="text-white font-medium text-right">{row.value}</span>
                  </div>
                ))}
                {item.specs.warranty && (
                  <div className="col-span-1 sm:col-span-2 bg-[#171a25] p-3 text-xs flex justify-between gap-3 text-red-300 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
                      Dealership Warranty
                    </span>
                    <span className="text-right">{item.specs.warranty}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Suitable crops / Farming regions */}
          <div className="p-4 rounded-xl bg-[#141722] border border-[#242938] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-gray-200 block">
                Recommended Applications in Botswana:
              </span>
              <span className="text-gray-400">{item.idealFor}</span>
            </div>
            {item.suitableCrops && item.suitableCrops.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.suitableCrops.map((c, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-[#1f2434] text-gray-300 text-[11px] border border-[#2d3448]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Sticky CTA */}
        <div className="bg-[#141722] border-t border-[#242938] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleCompare(item)}
              className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isCompared
                  ? 'bg-red-600 text-white'
                  : 'bg-[#1b1f2b] text-gray-300 hover:text-white border border-[#2c3245]'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>{isCompared ? 'Remove from Compare' : 'Add to Compare'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-[#1a1e2a] hover:bg-[#252a3a] text-gray-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire(item);
              }}
              className="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold tracking-wide shadow-md shadow-red-950/60 transition-all cursor-pointer flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Request Pro-Forma Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
