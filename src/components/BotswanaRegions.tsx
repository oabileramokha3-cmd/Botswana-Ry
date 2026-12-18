import React from 'react';
import { MapPin, Phone, Warehouse, MessageCircle } from 'lucide-react';
import { BOTSWANA_BRANCHES } from '../data/inventory';
import type { BranchLocation, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface BotswanaRegionsProps {
  branches?: BranchLocation[];
  siteSettings?: SiteSettings;
}

export const BotswanaRegions: React.FC<BotswanaRegionsProps> = ({
  branches = BOTSWANA_BRANCHES,
  siteSettings,
}) => {
  const settings = resolveSiteSettings(siteSettings);
  const hqPhoneHref = `tel:${settings.phoneDisplay.replace(/\s+/g, '')}`;

  return (
    <section id="locations" className="scroll-mt-28 py-16 sm:py-20 bg-[#0a0b0e] border-t border-[#1e222e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>{settings.locationsBadge}</span>
          </div>
          <h2 className="animate-text-reveal text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            {settings.locationsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            {settings.locationsSubtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {branches.map((branch, i) => {
            const phoneTrimmed = (branch.phone || '').trim();
            const waTrimmed = (branch.whatsapp || '').trim();
            return (
              <div
                key={i}
                className="bg-[#12141c] border border-[#242938] rounded-2xl p-6 flex flex-col justify-between shadow-xl hover:border-red-600/50 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center font-bold">
                      <Warehouse className="w-5 h-5" />
                    </div>
                    {branch.isHQ ? (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-600 text-white">
                        Main Warehouse
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#1a1f2d] text-gray-300 border border-[#2c3347]">
                        Inventory Yard
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white">{branch.name}</h3>
                    <p className="text-xs text-gray-400 mt-1 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-gray-400 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-red-400" />
                        Phone:
                      </span>
                      {phoneTrimmed ? (
                        <a
                          href={`tel:${phoneTrimmed}`}
                          className="text-red-400 font-semibold hover:underline tabular-nums"
                        >
                          {phoneTrimmed}
                        </a>
                      ) : (
                        <a
                          href={hqPhoneHref}
                          title={`Call Mmamashia HQ: ${settings.phoneDisplay}`}
                          className="text-gray-300 hover:text-white text-[11px] font-medium tabular-nums whitespace-nowrap"
                        >
                          {settings.phoneDisplay} (HQ)
                        </a>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-gray-400 flex items-center gap-1">
                        <MessageCircle className="w-3 h-3 text-emerald-400" />
                        WhatsApp:
                      </span>
                      {waTrimmed ? (
                        <a
                          href={buildWhatsAppUrl(
                            `Hello RY AGRI Botswana (${branch.name}), I would like assistance.`,
                            waTrimmed
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 font-semibold hover:underline tabular-nums"
                        >
                          {waTrimmed}
                        </a>
                      ) : (
                        <a
                          href={buildWhatsAppUrl(
                            `Hello RY AGRI Botswana, I am inquiring about inventory in ${branch.name}.`,
                            settings.whatsappDisplay
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400/80 hover:text-emerald-300 text-[11px]"
                        >
                          HQ Desk
                        </a>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      <span className="font-semibold text-gray-300 block mb-0.5">Hours:</span>
                      <span>{branch.hours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#1e222e]">
                  <div className="text-[10px] text-gray-400 bg-[#161924] p-2.5 rounded-lg border border-[#232736]">
                    <span className="font-bold text-gray-300 block mb-0.5">Capabilities:</span>
                    {branch.facilities}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
