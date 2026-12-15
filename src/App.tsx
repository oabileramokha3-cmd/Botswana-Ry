import React, { useEffect, useMemo, useState } from 'react';
import {
  BOTSWANA_BRANCHES,
  INVENTORY_ITEMS,
} from './data/inventory';
import type {
  BranchLocation,
  FilterState,
  MachineryCategory,
  MachineryItem,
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
import { AdminPortal } from './components/portal/AdminPortal';
import { fetchCatalog, type PortalSession } from './services/api';
import {
  CheckCircle2,
  SearchX,
  Tractor,
  X,
} from 'lucide-react';

function isPortalHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#portal' || window.location.pathname === '/portal';
}

export default function App() {
  const [inventory, setInventory] = useState<MachineryItem[]>(INVENTORY_ITEMS);
  const [branches, setBranches] = useState<BranchLocation[]>(BOTSWANA_BRANCHES);
  const [portalOpen, setPortalOpen] = useState<boolean>(isPortalHash);
  const [portalSession, setPortalSession] = useState<PortalSession | null>(null);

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

  useEffect(() => {
    let active = true;
    fetchCatalog()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.inventory) && data.inventory.length > 0) {
          setInventory(data.inventory);
        }
        if (Array.isArray(data.branches) && data.branches.length > 0) {
          setBranches(data.branches);
        }
      })
      .catch(() => {
        // Keep bundled initial data if catalog endpoint is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setPortalOpen(isPortalHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openPortalView = () => {
    window.location.hash = 'portal';
    setPortalOpen(true);
    window.scrollTo({ top: 0 });
  };

  const closePortalView = () => {
    if (window.location.hash === '#portal') {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
    setPortalOpen(false);
    window.scrollTo({ top: 0 });
  };

  // Filter & Search Logic
  const filteredItems = useMemo(() => {
    return inventory
      .filter((item) => {
        if (filters.searchQuery.trim()) {
          const query = filters.searchQuery.toLowerCase();
          const matchesName = item.name.toLowerCase().includes(query);
          const matchesModel = item.model.toLowerCase().includes(query);
          const matchesCategory = item.categoryLabel.toLowerCase().includes(query);
          const matchesShort = item.shortDescription.toLowerCase().includes(query);
          const matchesIdeal = item.idealFor.toLowerCase().includes(query);
          const matchesLocation = item.location.toLowerCase().includes(query);
          const matchesHp = item.hpRating
            ? `${item.hpRating}hp`.includes(query) || `${item.hpRating} hp`.includes(query)
            : false;

          if (
            !matchesName &&
            !matchesModel &&
            !matchesCategory &&
            !matchesShort &&
            !matchesIdeal &&
            !matchesLocation &&
            !matchesHp
          ) {
            return false;
          }
        }

        if (filters.category !== 'all' && item.category !== filters.category) {
          return false;
        }

        if (filters.condition !== 'All' && item.condition !== filters.condition) {
          return false;
        }

        if (filters.stockOnly && !item.stockStatus.startsWith('In Stock')) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-asc') {
          const ap = a.isPriceOnRequest || a.priceBWP <= 0 ? Number.MAX_SAFE_INTEGER : a.priceBWP;
          const bp = b.isPriceOnRequest || b.priceBWP <= 0 ? Number.MAX_SAFE_INTEGER : b.priceBWP;
          return ap - bp;
        }
        if (filters.sortBy === 'price-desc') {
          const ap = a.isPriceOnRequest || a.priceBWP <= 0 ? -1 : a.priceBWP;
          const bp = b.isPriceOnRequest || b.priceBWP <= 0 ? -1 : b.priceBWP;
          return bp - ap;
        }
        if (filters.sortBy === 'hp-desc') return (b.hpRating || 0) - (a.hpRating || 0);
        if (filters.sortBy === 'newest') return b.year - a.year;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [inventory, filters]);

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
        <div className="fixed top-20 right-6 z-[70] bg-[#161a25] border border-red-500/80 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-in slide-in-from-top-2 max-w-sm">
          <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-gray-400 hover:text-white ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {portalOpen ? (
        <AdminPortal
          session={portalSession}
          onSessionChange={setPortalSession}
          inventory={inventory}
          onInventoryUpdated={setInventory}
          branches={branches}
          onBranchesUpdated={setBranches}
          onBackToStorefront={closePortalView}
          onToast={showToast}
        />
      ) : (
        <>
          {/* Header */}
          <Header
            branches={branches}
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
                    Explore brand new 4WD &amp; walking tractors, wheel loaders, mini excavators, disc ploughs, planters, boom sprayers, harvesters, balers, mills, and diesel water pumps from our official May 2026 catalog.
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
                    type="button"
                    onClick={() =>
                      setFilters({
                        searchQuery: '',
                        category: 'all',
                        condition: 'All',
                        minPrice: 0,
                        maxPrice: 3000000,
                        minHp: 0,
                        maxHp: 300,
                        stockOnly: false,
                        sortBy: 'featured',
                      })
                    }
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
            <BotswanaRegions branches={branches} />

            {/* Real Farmer Reviews & Case Studies */}
            <Testimonials />

            {/* Knowledge Base & FAQs */}
            <FaqSection />

            {/* Interactive Contact & Quotation Form */}
            <ContactInquirySection
              inventory={inventory}
              selectedMachine={inquiryMachine}
              onClearSelectedMachine={() => setInquiryMachine(null)}
              prefilledNotes={prefilledFinanceNotes}
            />
          </main>

          {/* Footer */}
          <Footer
            onNavigate={handleNavigate}
            onOpenQuickQuote={() => handleNavigate('contact')}
            onOpenPortal={openPortalView}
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
        </>
      )}
    </div>
  );
}

