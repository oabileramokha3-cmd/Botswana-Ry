import React, { useState, useMemo } from 'react';
import { 
  INVENTORY_ITEMS, 
  BOTSWANA_BRANCHES 
} from './data/inventory';
import { 
  MachineryItem, 
  FilterState, 
  MachineryCategory 
} from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { FilterBar } from './components/FilterBar';
import { MachineryCard } from './components/MachineryCard';
import { MachineryDetailModal } from './components/MachineryDetailModal';
import { ComparisonDrawer } from './components/ComparisonDrawer';
import { FinanceCalculator } from './components/FinanceCalculator';
import { ServicesAndParts } from './components/ServicesAndParts';
import { BotswanaRegions } from './components/BotswanaRegions';
import { Testimonials } from './components/Testimonials';
import { FaqSection } from './components/FaqSection';
import { ContactInquirySection } from './components/ContactInquirySection';
import { Footer } from './components/Footer';
import { 
  Sparkles, 
  CheckCircle2, 
  X, 
  SlidersHorizontal,
  Flame,
  ArrowRight,
  Tractor,
  ShieldCheck,
  SearchX
} from 'lucide-react';

export default function App() {
  // Filter state
  const [filters, setFilters] = useState<FilterState>({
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

  // Selected item for full specs modal
  const [selectedMachine, setSelectedMachine] = useState<MachineryItem | null>(null);

  // Machine selected specifically for the contact quote form
  const [inquiryMachine, setInquiryMachine] = useState<MachineryItem | null>(null);

  // Compared items (up to 3)
  const [comparedItems, setComparedItems] = useState<MachineryItem[]>([]);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);

  // Prefilled notes from Finance Calculator
  const [prefilledFinanceNotes, setPrefilledFinanceNotes] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Filter & Search Logic
  const filteredItems = useMemo(() => {
    return INVENTORY_ITEMS.filter((item) => {
      // Search query check
      if (filters.searchQuery.trim()) {
        const query = filters.searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesModel = item.model.toLowerCase().includes(query);
        const matchesCategory = item.categoryLabel.toLowerCase().includes(query);
        const matchesShort = item.shortDescription.toLowerCase().includes(query);
        const matchesIdeal = item.idealFor.toLowerCase().includes(query);
        const matchesLocation = item.location.toLowerCase().includes(query);
        const matchesHp = item.hpRating ? `${item.hpRating}hp`.includes(query) || `${item.hpRating} hp`.includes(query) : false;

        if (!matchesName && !matchesModel && !matchesCategory && !matchesShort && !matchesIdeal && !matchesLocation && !matchesHp) {
          return false;
        }
      }

      // Category check
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }

      // Condition check
      if (filters.condition !== 'All' && item.condition !== filters.condition) {
        return false;
      }

      // In stock check
      if (filters.stockOnly && !item.stockStatus.startsWith('In Stock')) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.priceBWP - b.priceBWP;
      if (filters.sortBy === 'price-desc') return b.priceBWP - a.priceBWP;
      if (filters.sortBy === 'hp-desc') return (b.hpRating || 0) - (a.hpRating || 0);
      if (filters.sortBy === 'newest') return b.year - a.year;
      // Default: featured first
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [filters]);

  // Navigation smoothly scrolls to anchor section
  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'implements') {
      setFilters((prev) => ({ ...prev, category: 'tillage' }));
      const el = document.getElementById('inventory');
      el?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Compare toggling
  const handleToggleCompare = (item: MachineryItem) => {
    const exists = comparedItems.some((x) => x.id === item.id);
    if (exists) {
      setComparedItems((prev) => prev.filter((x) => x.id !== item.id));
      showToast(`Removed ${item.name} from comparison.`);
    } else {
      if (comparedItems.length >= 3) {
        showToast('You can compare a maximum of 3 machinery items at once.');
        return;
      }
      setComparedItems((prev) => [...prev, item]);
      showToast(`Added ${item.name} to comparison.`);
    }
  };

  // Open Quick Quote / Inquire for machine
  const handleInquireMachine = (item: MachineryItem) => {
    setInquiryMachine(item);
    handleNavigate('contact');
    showToast(`Selected ${item.name} for official quotation.`);
  };

  // Hero Quick Search
  const handleHeroSearch = (query: string, category: MachineryCategory) => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: query,
      category: category,
    }));
    handleNavigate('inventory');
  };

  // Finance prefill handler
  const handleFinancePrefill = (notes: string, program: string) => {
    setPrefilledFinanceNotes(notes);
    handleNavigate('contact');
    showToast(`Applied ${program} calculation to quotation request form.`);
  };

  return (
    <div className="min-h-screen bg-[#08090c] text-white flex flex-col font-sans selection:bg-red-600 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#161a25] border border-red-500/80 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-gray-400 hover:text-white ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <Header
        onNavigate={handleNavigate}
        comparedItems={comparedItems}
        onOpenCompare={() => setCompareDrawerOpen(true)}
        onOpenQuickQuote={() => handleNavigate('contact')}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <div id="hero">
          <Hero
            onSearchSubmit={handleHeroSearch}
            onExploreClick={() => handleNavigate('inventory')}
            onFinanceClick={() => handleNavigate('finance')}
          />
        </div>

        {/* Inventory Section (Core Showcase) */}
        <section id="inventory" className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1f2330] pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#221010] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Tractor className="w-3.5 h-3.5" />
                Agricultural Machinery &amp; Implements Inventory
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
                FARMING MACHINES &amp; TRACTORS IN STOCK
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-xl">
                Explore brand new 4WD tractors, heavy disc ploughs, vacuum seeders, boom sprayers, and combine harvesters ready for field dispatch across Botswana.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-gray-400">Currency:</span>
              <span className="font-bold text-white bg-[#141722] border border-[#272d3e] px-2.5 py-1.5 rounded-lg text-red-400">
                Botswana Pula (BWP)
              </span>
            </div>
          </div>

          {/* Filter Bar */}
          <FilterBar
            filters={filters}
            onChange={setFilters}
            totalResults={filteredItems.length}
          />

          {/* Inventory Machinery Grid */}
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {filteredItems.map((item) => (
                <MachineryCard
                  key={item.id}
                  item={item}
                  onSelect={setSelectedMachine}
                  onInquire={handleInquireMachine}
                  isCompared={comparedItems.some((x) => x.id === item.id)}
                  onToggleCompare={handleToggleCompare}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-[#12141c] border border-[#222736] rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto">
              <SearchX className="w-12 h-12 text-gray-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Equipment Matches Your Criteria</h3>
              <p className="text-xs text-gray-400">
                We couldn&apos;t find any machinery matching your current filter settings. Try clearing search keywords or choosing &quot;All Equipment&quot;.
              </p>
              <button
                onClick={() => setFilters({
                  searchQuery: '',
                  category: 'all',
                  condition: 'All',
                  minPrice: 0,
                  maxPrice: 3000000,
                  minHp: 0,
                  maxHp: 300,
                  stockOnly: false,
                  sortBy: 'featured',
                })}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>

        {/* Botswana Agricultural Finance Calculator */}
        <FinanceCalculator onPreFillInquiry={handleFinancePrefill} />

        {/* Mobile Field Service & Spare Parts */}
        <ServicesAndParts onSuccessToast={showToast} />

        {/* Nationwide Depot Network */}
        <BotswanaRegions />

        {/* Real Farmer Reviews & Case Studies */}
        <Testimonials />

        {/* Knowledge Base & FAQs */}
        <FaqSection />

        {/* Interactive Contact & Quotation Form */}
        <ContactInquirySection
          selectedMachine={inquiryMachine}
          onClearSelectedMachine={() => setInquiryMachine(null)}
          prefilledNotes={prefilledFinanceNotes}
        />
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenQuickQuote={() => handleNavigate('contact')}
      />

      {/* Detailed Spec Modal */}
      {selectedMachine && (
        <MachineryDetailModal
          item={selectedMachine}
          onClose={() => setSelectedMachine(null)}
          onInquire={handleInquireMachine}
          onToggleCompare={handleToggleCompare}
          isCompared={comparedItems.some((x) => x.id === selectedMachine.id)}
        />
      )}

      {/* Comparison Drawer */}
      {compareDrawerOpen && (
        <ComparisonDrawer
          items={comparedItems}
          onClose={() => setCompareDrawerOpen(false)}
          onRemove={(id) => setComparedItems((prev) => prev.filter((x) => x.id !== id))}
          onClearAll={() => setComparedItems([])}
          onInquireItem={handleInquireMachine}
        />
      )}
    </div>
  );
}
