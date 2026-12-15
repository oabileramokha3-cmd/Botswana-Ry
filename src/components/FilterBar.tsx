import React from 'react';
import { 
  Search, 
  X, 
  SlidersHorizontal, 
  RotateCcw,
  Tractor,
  Layers,
  Sparkles,
  Zap,
  Gauge
} from 'lucide-react';
import { FilterState, MachineryCategory } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onChange: (newFilters: FilterState) => void;
  totalResults: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  totalResults,
}) => {
  const categories: { id: MachineryCategory; label: string; count?: number }[] = [
    { id: 'all', label: 'All Equipment' },
    { id: 'tractors', label: 'Tractors' },
    { id: 'loaders', label: 'Loaders & Excavators' },
    { id: 'tillage', label: 'Tillage & Implements' },
    { id: 'planting', label: 'Planters & Seeders' },
    { id: 'sprayers', label: 'Sprayers & Spreaders' },
    { id: 'harvesting', label: 'Harvesters & Haymaking' },
    { id: 'trailers', label: 'Trailers, Engines & Pumps' },
    { id: 'feed', label: 'Feed, Mills & Threshers' },
  ];

  const handleCategoryClick = (category: MachineryCategory) => {
    onChange({ ...filters, category });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, searchQuery: e.target.value });
  };

  const handleReset = () => {
    onChange({
      searchQuery: '',
      category: 'all',
      condition: 'All',
      minPrice: 0,
      maxPrice: 3000000,
      minHp: 0,
      maxHp: 300,
      stockOnly: false,
      sortBy: 'featured',
    });
  };

  const hasActiveFilters = 
    filters.searchQuery !== '' || 
    filters.category !== 'all' || 
    filters.condition !== 'All' || 
    filters.stockOnly ||
    filters.sortBy !== 'featured';

  return (
    <div className="bg-[#0f1117] border border-[#232733] rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
      {/* Top Search Bar & Sort Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Search input */}
        <div className="md:col-span-7 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by model, horsepower, implement (e.g. 185HP, Disc Plough, Pandamatenga)..."
            className="w-full bg-[#161922] border border-[#2b303e] rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onChange({ ...filters, searchQuery: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Condition Filter */}
        <div className="md:col-span-2">
          <select
            value={filters.condition}
            onChange={(e) => onChange({ ...filters, condition: e.target.value })}
            className="w-full bg-[#161922] border border-[#2b303e] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
          >
            <option value="All">All Conditions</option>
            <option value="Brand New">Brand New Only</option>
            <option value="Certified Pre-Owned">Certified Pre-Owned</option>
          </select>
        </div>

        {/* Sort selector */}
        <div className="md:col-span-3">
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ ...filters, sortBy: e.target.value as any })}
            className="w-full bg-[#161922] border border-[#2b303e] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
          >
            <option value="featured">Sort: Featured &amp; Priority</option>
            <option value="price-asc">Price: Low to High (BWP)</option>
            <option value="price-desc">Price: High to Low (BWP)</option>
            <option value="hp-desc">Horsepower: High to Low</option>
            <option value="newest">Newest Production Year</option>
          </select>
        </div>
      </div>

      {/* Category Tabs (Segmented controls) */}
      <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 scrollbar-none text-xs">
        {categories.map((cat) => {
          const isActive = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className={`px-3.5 py-2 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? 'bg-red-600 text-white font-bold shadow-md shadow-red-950/60 border border-red-500'
                  : 'bg-[#151821] text-gray-300 hover:text-white hover:bg-[#1f2330] border border-[#252a38]'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Results Count & Fast Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1e222d] text-xs">
        <div className="flex items-center gap-3">
          <span className="text-gray-400">
            Showing <strong className="text-white font-semibold">{totalResults}</strong> agricultural machines &amp; implements
          </span>

          {/* Quick toggle: In stock only */}
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-gray-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={filters.stockOnly}
              onChange={(e) => onChange({ ...filters, stockOnly: e.target.checked })}
              className="rounded bg-[#161922] border-gray-700 text-red-600 focus:ring-0 focus:ring-offset-0 cursor-pointer w-3.5 h-3.5"
            />
            <span>In-Stock in Botswana Only</span>
          </label>
        </div>

        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
