import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  Menu,
  X,
  Scale,
  FileText,
  ShieldCheck,
  ChevronRight,
  MessageCircle,
  Truck,
  Facebook,
} from 'lucide-react';
import { BOTSWANA_BRANCHES } from '../data/inventory';
import type { BranchLocation, MachineryItem, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface HeaderProps {
  branches?: BranchLocation[];
  siteSettings?: SiteSettings;
  onNavigate: (sectionId: string) => void;
  comparedItems: MachineryItem[];
  onOpenCompare: () => void;
  onOpenQuickQuote: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  branches = BOTSWANA_BRANCHES,
  siteSettings,
  onNavigate,
  comparedItems,
  onOpenCompare,
  onOpenQuickQuote,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branchesDropdownOpen, setBranchesDropdownOpen] = useState(false);
  const settings = resolveSiteSettings(siteSettings);
  const phoneHref = `tel:${settings.phoneDisplay.replace(/\s+/g, '')}`;
  const whatsappHref = buildWhatsAppUrl(undefined, settings.whatsappDisplay);

  const handleNavClick = (sectionId: string) => {
    onNavigate(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#08090b]/95 backdrop-blur-md border-b border-[#222631]">
      {/* Top Banner Bar */}
      <div className="bg-[#590d0d] text-white border-b border-[#7f1d1d] text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="hidden sm:flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 font-medium text-red-100">
              <ShieldCheck className="w-3.5 h-3.5 text-red-300" />
              {settings.tagline} &middot; Mmamashia
            </span>
            <span className="hidden lg:inline-block text-red-300">|</span>
            <span className="hidden lg:flex items-center gap-1.5 text-red-100">
              <Truck className="w-3.5 h-3.5 text-red-300" />
              Nationwide Delivery to Lands &amp; Cattle Posts
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 sm:gap-4 text-xs font-semibold">
            <a
              href={phoneHref}
              className="flex items-center gap-1 text-white hover:text-red-200 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Office:</span>
              <span className="tabular-nums">{settings.phoneDisplay}</span>
            </a>
            <span className="text-red-300" aria-hidden="true">|</span>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="tabular-nums">WhatsApp: {settings.whatsappDisplay}</span>
            </a>
            {settings.facebookUrl && (
              <>
                <span className="hidden sm:inline text-red-300" aria-hidden="true">|</span>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${settings.companyName} on Facebook`}
                  className="hidden sm:flex items-center gap-1 text-red-100 hover:text-white transition-colors whitespace-nowrap"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Facebook</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Navigation */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3 sm:gap-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('hero')}
          className="flex items-center gap-1.5 sm:gap-3 cursor-pointer group select-none text-left min-w-0 flex-1 lg:flex-initial"
          aria-label={`${settings.companyName} Home`}
        >
          <div className="h-7 sm:h-11 px-1 sm:px-1.5 py-0.5 sm:py-1 rounded-full bg-white flex items-center justify-center shadow-lg shadow-red-950/60 border border-red-500/40 group-hover:scale-[1.03] transition-transform shrink-0">
            <img
              src={settings.logoUrl}
              alt={`${settings.companyName} Logo`}
              className="h-full w-auto object-contain rounded-full"
            />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="block text-sm sm:text-2xl font-black tracking-tight text-white font-heading truncate">
              {settings.companyName}
            </span>
            <span className="hidden sm:block text-[10px] text-gray-400 font-medium tracking-wide whitespace-nowrap">
              {settings.address} &middot; Field Service
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-300">
          <button
            type="button"
            onClick={() => handleNavClick('inventory')}
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all whitespace-nowrap shrink-0"
          >
            Machinery Inventory
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('implements')}
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all whitespace-nowrap shrink-0"
          >
            Farming Implements
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('sales-team')}
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all whitespace-nowrap shrink-0"
          >
            Sales Team
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('service-parts')}
            className="hover:text-white transition-colors cursor-pointer py-1 relative hover:after:w-full after:w-0 after:h-0.5 after:bg-red-600 after:absolute after:bottom-0 after:left-0 after:transition-all whitespace-nowrap shrink-0"
          >
            Parts &amp; Service
          </button>

          {/* Depots Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setBranchesDropdownOpen(!branchesDropdownOpen)}
              onMouseEnter={() => setBranchesDropdownOpen(true)}
              className="hover:text-white transition-colors cursor-pointer py-1 flex items-center gap-1 whitespace-nowrap shrink-0"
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
                  RY AGRI Botswana Warehouses
                </div>
                {branches.map((b, i) => {
                  const hasPhone = Boolean(b.phone && b.phone.trim());
                  const hasWa = Boolean(b.whatsapp && b.whatsapp.trim());
                  return (
                    <button
                      type="button"
                      key={i}
                      className="w-full p-2.5 rounded-lg hover:bg-[#1c202a] transition-colors cursor-pointer text-left"
                      onClick={() => {
                        setBranchesDropdownOpen(false);
                        handleNavClick('locations');
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs text-white">{b.name}</span>
                        {b.isHQ && (
                          <span className="text-[9px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.5 rounded shrink-0">
                            MAIN
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">{b.address}</p>
                      <p className="text-[11px] text-red-400 font-medium mt-0.5 tabular-nums">
                        {hasPhone || hasWa
                          ? [hasPhone ? b.phone : '', hasWa ? `WA ${b.whatsapp}` : ''].filter(Boolean).join(' · ')
                          : 'Regional Inventory Yard'}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Comparison Tray Button */}
          {comparedItems.length > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="relative hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#181b22] border border-[#303645] text-xs font-semibold text-white hover:border-red-500 transition-colors whitespace-nowrap"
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
            type="button"
            onClick={onOpenQuickQuote}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-[11px] sm:text-sm font-bold shadow-md shadow-red-950/40 border border-red-500/40 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Request Quote</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-lg bg-[#14161d] text-gray-300 hover:text-white border border-[#262a35] shrink-0"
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
              type="button"
              onClick={() => handleNavClick('inventory')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Machinery Inventory</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('implements')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Farming Implements</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('sales-team')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-[#1a1d26] flex items-center justify-between"
            >
              <span>Sales Team &amp; Direct Quotes</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('service-parts')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Field Service &amp; Genuine Parts</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('locations')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Warehouses (Mmamashia, Kang, Francistown, Palapye, Oodi)</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('faq')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-200 hover:bg-[#1a1d26] hover:text-white flex items-center justify-between"
            >
              <span>Frequently Asked Questions</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {comparedItems.length > 0 && (
            <button
              type="button"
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
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>HQ: {settings.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>
                Phone: {settings.phoneDisplay} / WhatsApp: {settings.whatsappDisplay}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp {settings.whatsappDisplay}</span>
              </a>
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2]/20 border border-[#1877F2]/40 text-blue-300 font-semibold text-xs"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>Facebook Page</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
