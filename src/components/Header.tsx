import React, { useState } from 'react';
import { 
  Phone, 
  MapPin, 
  Clock, 
  Menu, 
  X, 
  Scale, 
  FileText, 
  ShieldCheck, 
  Wrench, 
  ChevronRight,
  MessageCircle,
  Truck
} from 'lucide-react';
import { BOTSWANA_BRANCHES } from '../data/inventory';
import { MachineryItem } from '../types';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  comparedItems: MachineryItem[];
  onOpenCompare: () => void;
  onOpenQuickQuote: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  comparedItems,
  onOpenCompare,
  onOpenQuickQuote,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branchesDropdownOpen, setBranchesDropdownOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    onNavigate(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#08090b]/95 backdrop-blur-md border-b border-[#222631]">
      {/* Top Banner Bar */}
      <div className="bg-[#590d0d] text-white border-b border-[#7f1d1d] text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 font-medium text-red-100">
              <ShieldCheck className="w-3.5 h-3.5 text-red-300" />
              Official Agricultural Equipment Dealer &middot; Botswana
            </span>
            <span className="hidden md:inline-block text-red-300">|</span>
            <span className="hidden md:flex items-center gap-1.5 text-red-100">
              <Truck className="w-3.5 h-3.5 text-red-300" />
              Nationwide Delivery to Lands &amp; Cattle Posts
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <a 
              href="tel:+2673951200" 
              className="flex items-center gap-1 text-white hover:text-red-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Gaborone:</span> +267 395 1200
            </a>
            <span className="text-red-300">|</span>
            <a 
              href="https://wa.me/26772345678?text=Hello%20RY%20AGRI%20Botswana%2C%20I%20would%20like%20to%20inquire%20about%20agricultural%20machinery." 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Sales</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => handleNavClick('hero')} 
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gradient-to-br from-[#dc2626] via-[#991b1b] to-[#7f1d1d] flex items-center justify-center shadow-lg shadow-red-950/60 border border-red-500/30 group-hover:border-red-400 transition-all">
            <span className="font-display text-2xl font-bold tracking-wider text-white">RY</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white font-heading">
                RY AGRI
              </span>
              <span className="text-xs uppercase tracking-widest font-bold text-red-500">
                BOTSWANA
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium tracking-wide">
              Machinery &middot; Implements &middot; Field Service
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-300">
          <button 
            onClick={() => handleNavClick('inventory')} 
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Machinery Inventory
          </button>
          
          <button 
            onClick={() => handleNavClick('implements')} 
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Farming Implements
          </button>

          <button 
            onClick={() => handleNavClick('finance')} 
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            CEDA / NDB Finance
          </button>

          <button 
            onClick={() => handleNavClick('service-parts')} 
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Parts &amp; Field Service
          </button>

          {/* Depots Dropdown */}
          <div className="relative">
            <button
              onClick={() => setBranchesDropdownOpen(!branchesDropdownOpen)}
              onMouseEnter={() => setBranchesDropdownOpen(true)}
              className="hover:text-white transition-colors cursor-pointer py-1 flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-red-500" />
              Depots
            </button>

            {branchesDropdownOpen && (
              <div 
                onMouseLeave={() => setBranchesDropdownOpen(false)}
                className="absolute top-full left-0 mt-2 w-72 bg-[#12141a] border border-[#2b303d] rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-1"
              >
                <div className="px-3 py-2 border-b border-gray-800 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  RY AGRI Botswana Locations
                </div>
                {BOTSWANA_BRANCHES.map((b, i) => (
                  <div 
                    key={i} 
                    className="p-2.5 rounded-lg hover:bg-[#1c202a] transition-colors cursor-pointer text-left"
                    onClick={() => {
                      setBranchesDropdownOpen(false);
                      handleNavClick('locations');
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-white">{b.name}</span>
                      {b.isHQ && <span className="text-[9px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.5 rounded">HQ</span>}
                    </div>
                    <p className="text-[11px] text-gray-400 truncate mt-0.5">{b.address}</p>
                    <p className="text-[11px] text-red-400 font-medium mt-0.5">{b.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Comparison Tray Button */}
          {comparedItems.length > 0 && (
            <button
              onClick={onOpenCompare}
              className="relative hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#181b22] border border-[#303645] text-xs font-semibold text-white hover:border-red-500 transition-colors"
            >
              <Scale className="w-4 h-4 text-red-500" />
              <span>Compare</span>
              <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center">
                {comparedItems.length}
              </span>
            </button>
          )}

          {/* Request Quote Button */}
          <button
            onClick={onOpenQuickQuote}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-red-950/40 border border-red-500/40 transition-all cursor-pointer active:scale-95"
          >
            <FileText className="w-4 h-4" />
            <span>Request Quote</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-[#14161d] text-gray-300 hover:text-white border border-[#262a35]"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d0f14] border-b border-[#242834] px-4 pt-3 pb-6 space-y-4">
          <div className="space-y-1">
            <button
              onClick={() => handleNavClick('inventory')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Machinery Inventory</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => handleNavClick('implements')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Farming Implements</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => handleNavClick('finance')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-[#1a1d26] flex items-center justify-between"
            >
              <span>CEDA / NDB Agricultural Finance</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => handleNavClick('service-parts')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Field Service &amp; Genuine Parts</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => handleNavClick('locations')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Branches (Gaborone, Pandamatenga, Francistown, Ghanzi)</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Frequently Asked Questions</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {comparedItems.length > 0 && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCompare();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#181b22] border border-[#303645] text-sm font-semibold text-white"
            >
              <Scale className="w-4 h-4 text-red-500" />
              <span>Compare Selected Equipment ({comparedItems.length})</span>
            </button>
          )}

          <div className="pt-3 border-t border-[#222530] text-xs text-gray-400 space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-red-500" />
              <span>Gaborone HQ: Plot 20562, Gaborone West Industrial</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-red-500" />
              <span>Direct Phone: +267 395 1200 / +267 72 345 678</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
