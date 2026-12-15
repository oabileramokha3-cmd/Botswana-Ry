import React from 'react';
import { X, Scale, Trash2 } from 'lucide-react';
import type { MachineryItem } from '../types';
import { formatMachineryPrice, isStudioCutout } from '../utils/media';

interface ComparisonDrawerProps {
  items: MachineryItem[];
  onClose: () => void;
  onRemove: (itemId: string) => void;
  onClearAll: () => void;
  onInquireItem: (item: MachineryItem) => void;
}

export const ComparisonDrawer: React.FC<ComparisonDrawerProps> = ({
  items,
  onClose,
  onRemove,
  onClearAll,
  onInquireItem,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in">
      <div
        className="relative w-full max-w-5xl bg-[#0f1118] border border-[#282d3d] rounded-2xl shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="bg-[#141722] border-b border-[#242938] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-500" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              Equipment Comparison ({items.length} of 3 items)
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-gray-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-[#202534] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="p-6 overflow-x-auto max-h-[75vh]">
          <div className="min-w-[640px]">
            {/* Header Cards Row */}
            <div className="grid grid-cols-4 gap-4 pb-6 border-b border-[#232734]">
              <div className="col-span-1 flex flex-col justify-end text-xs font-semibold text-gray-400 uppercase tracking-wider pb-2">
                Machinery Models
              </div>

              {items.map((item) => {
                const cutout = isStudioCutout(item.images[0]);
                return (
                  <div
                    key={item.id}
                    className="relative bg-[#151823] p-4 rounded-xl border border-[#272d3f] flex flex-col justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="absolute top-2 right-2 z-10 p-1 rounded bg-black/60 text-gray-300 hover:text-red-400 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div>
                      <div
                        className={`w-full h-28 rounded-lg mb-3 overflow-hidden ${
                          cutout ? 'bg-white' : 'bg-[#0e1015]'
                        }`}
                      >
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className={
                            cutout
                              ? 'w-full h-full object-contain p-1.5'
                              : 'w-full h-full object-cover'
                          }
                        />
                      </div>
                      <span className="text-[10px] text-red-400 uppercase font-bold tracking-wider">
                        {item.categoryLabel}
                      </span>
                      <h3 className="text-sm font-bold text-white line-clamp-2 mt-0.5">
                        {item.name}
                      </h3>
                      <div className="text-sm font-extrabold text-white mt-2">
                        {formatMachineryPrice(item)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInquireItem(item);
                      }}
                      className="mt-3 w-full py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Request Quote
                    </button>
                  </div>
                );
              })}

              {/* Placeholder column if less than 3 */}
              {Array.from({ length: 3 - items.length }).map((_, i) => (
                <div
                  key={i}
                  className="border-2 border-dashed border-[#202432] rounded-xl flex items-center justify-center p-6 text-center text-xs text-gray-500"
                >
                  Select another equipment item from inventory to compare side-by-side
                </div>
              ))}
            </div>

            {/* Comparison Rows */}
            <div className="divide-y divide-[#1e2330] text-xs">
              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Category</span>
                {items.map((item) => (
                  <span key={item.id} className="text-white font-semibold">
                    {item.categoryLabel}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Model Code(s)</span>
                {items.map((item) => (
                  <span key={item.id} className="text-gray-200 font-mono">
                    {item.model}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Power / Rating</span>
                {items.map((item) => (
                  <span key={item.id} className="text-white font-bold">
                    {item.hpRating
                      ? `${item.hpRating} HP`
                      : item.hpRequired
                        ? item.hpRequired
                        : item.workingWidth || item.capacity || 'See Specs'}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Primary Specification</span>
                {items.map((item) => (
                  <span key={item.id} className="text-gray-300">
                    {item.specRows?.[0]
                      ? `${item.specRows[0].label}: ${item.specRows[0].value}`
                      : item.specs.engine || item.specs.discsOrShanks || 'Heavy Duty Commercial'}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Secondary Specification</span>
                {items.map((item) => (
                  <span key={item.id} className="text-gray-300">
                    {item.specRows?.[1]
                      ? `${item.specRows[1].label}: ${item.specRows[1].value}`
                      : item.specs.transmission || item.specs.dimensions || 'Standard Factory Build'}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Depot Location</span>
                {items.map((item) => (
                  <span key={item.id} className="text-emerald-400 font-medium">
                    {item.stockStatus}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 py-3 items-center gap-3">
                <span className="text-gray-400 font-medium">Dealer Warranty</span>
                {items.map((item) => (
                  <span key={item.id} className="text-red-400 font-semibold">
                    {item.specs.warranty}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#141722] border-t border-[#242938] px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#1f2434] hover:bg-[#2a3044] text-white text-xs font-semibold cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
