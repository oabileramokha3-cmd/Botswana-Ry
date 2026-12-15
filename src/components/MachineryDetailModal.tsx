import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Wrench, 
  MapPin, 
  Printer, 
  Scale, 
  Clock, 
  Gauge, 
  Fuel, 
  Cog,
  Share2
} from 'lucide-react';
import { MachineryItem } from '../types';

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

  if (!item) return null;

  const formatPula = (amount: number) => {
    return `P ${amount.toLocaleString('en-US')}`;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl bg-[#0e1016] border border-[#262b3a] rounded-2xl shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="bg-[#141722] border-b border-[#242938] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase font-extrabold tracking-wider text-red-500 bg-red-950/60 border border-red-800/80 px-2.5 py-1 rounded">
              {item.categoryLabel}
            </span>
            <span className="text-xs text-gray-400">
              Model: <span className="text-white font-semibold">{item.model}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 text-gray-400 hover:text-white hover:bg-[#1f2332] rounded-lg transition-colors cursor-pointer"
              title="Print Specification Sheet"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-[#1f2332] rounded-lg transition-colors cursor-pointer"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="max-h-[80vh] overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Top Title & Price Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#202534] pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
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
              <p className="text-sm text-gray-300 mt-1 max-w-xl">
                {item.tagline}
              </p>
            </div>

            <div className="bg-[#151824] p-4 rounded-xl border border-[#272d3f] min-w-[220px] text-right">
              <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold block">
                Cash / Bank Price (BWP)
              </span>
              <span className="text-2xl sm:text-3xl font-black text-white block">
                {formatPula(item.priceBWP)}
              </span>
              <span className="text-xs text-emerald-400 font-semibold mt-0.5 block">
                CEDA / NDB Approved Equipment
              </span>
            </div>
          </div>

          {/* Photo Gallery & Angle Switcher */}
          <div className="space-y-3">
            <div className="relative aspect-[16/9] sm:aspect-[16/9] rounded-xl overflow-hidden bg-[#151720] border border-[#242938]">
              <img
                src={item.images[activeImageIdx] || item.images[0]}
                alt={item.name}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs text-gray-300 border border-white/10">
                Photo {activeImageIdx + 1} of {item.images.length}
              </div>
            </div>

            {item.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {item.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative w-24 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeImageIdx === idx ? 'border-red-500 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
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
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
              Standard Commercial Equipment Features
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {item.keyFeatures.map((feat, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-lg bg-[#141620] border border-[#222734] text-xs text-gray-200">
                  <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Specifications Table */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-red-400 tracking-wider">
              Factory Technical Specification Matrix
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#262c3d] rounded-xl overflow-hidden border border-[#262c3d]">
              {item.specs.engine && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Engine Type</span>
                  <span className="text-white font-medium text-right">{item.specs.engine}</span>
                </div>
              )}
              {item.specs.cylinders && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Cylinders / Cooling</span>
                  <span className="text-white font-medium text-right">{item.specs.cylinders} Cylinders Tropical</span>
                </div>
              )}
              {item.specs.displacement && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Displacement</span>
                  <span className="text-white font-medium text-right">{item.specs.displacement}</span>
                </div>
              )}
              {item.specs.transmission && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Transmission</span>
                  <span className="text-white font-medium text-right">{item.specs.transmission}</span>
                </div>
              )}
              {item.specs.gears && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Gears &amp; Speeds</span>
                  <span className="text-white font-medium text-right">{item.specs.gears}</span>
                </div>
              )}
              {item.specs.hydraulics && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Hydraulic Pump Flow</span>
                  <span className="text-white font-medium text-right">{item.specs.hydraulics}</span>
                </div>
              )}
              {item.specs.pto && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">PTO Speeds</span>
                  <span className="text-white font-medium text-right">{item.specs.pto}</span>
                </div>
              )}
              {item.specs.liftCapacity && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">3-Point Lift Capacity</span>
                  <span className="text-white font-medium text-right">{item.specs.liftCapacity}</span>
                </div>
              )}
              {item.specs.fuelTankCapacity && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Fuel Tank</span>
                  <span className="text-white font-medium text-right">{item.specs.fuelTankCapacity}</span>
                </div>
              )}
              {item.specs.weightKg && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Operating Weight</span>
                  <span className="text-white font-medium text-right">{item.specs.weightKg.toLocaleString()} kg</span>
                </div>
              )}
              {item.specs.discsOrShanks && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Blades / Shanks</span>
                  <span className="text-white font-medium text-right">{item.specs.discsOrShanks}</span>
                </div>
              )}
              {item.specs.workingWidth && (
                <div className="bg-[#12141c] p-3 text-xs flex justify-between">
                  <span className="text-gray-400">Working Swath</span>
                  <span className="text-white font-medium text-right">{item.specs.workingWidth}</span>
                </div>
              )}
              {item.specs.warranty && (
                <div className="col-span-1 sm:col-span-2 bg-[#171a25] p-3 text-xs flex justify-between text-red-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-red-500" />
                    Dealership Warranty
                  </span>
                  <span>{item.specs.warranty}</span>
                </div>
              )}
            </div>
          </div>

          {/* Suitable crops / Farming regions */}
          <div className="p-4 rounded-xl bg-[#141722] border border-[#242938] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-gray-200 block">Recommended Applications in Botswana:</span>
              <span className="text-gray-400">{item.idealFor}</span>
            </div>
            {item.suitableCrops && (
              <div className="flex flex-wrap gap-1">
                {item.suitableCrops.map((c, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-[#1f2434] text-gray-300 text-[11px] border border-[#2d3448]">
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
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-[#1a1e2a] hover:bg-[#252a3a] text-gray-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>

            <button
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
