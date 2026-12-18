import React from 'react';
import {
  FileText,
  MapPin,
  MessageCircle,
  UserCheck,
  Users,
} from 'lucide-react';
import type { SalesRepPublic, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface SalesTeamSectionProps {
  salesTeam: SalesRepPublic[];
  selectedSalesRepId: string;
  onSelectSalesRep: (repId: string) => void;
  siteSettings?: SiteSettings;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const SalesTeamSection: React.FC<SalesTeamSectionProps> = ({
  salesTeam,
  selectedSalesRepId,
  onSelectSalesRep,
  siteSettings,
}) => {
  const settings = resolveSiteSettings(siteSettings);

  return (
    <section
      id="sales-team"
      className="scroll-mt-28 py-10 sm:py-12 bg-[#0b0c10] border-t border-[#1e222e]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6 border-b border-[#1f2330] pb-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-[11px] font-bold uppercase tracking-wider">
              <Users className="w-3 h-3" />
              <span>{settings.salesTeamBadge}</span>
            </div>
            <h2 className="animate-text-reveal text-xl sm:text-2xl font-black text-white tracking-tight font-heading">
              {settings.salesTeamTitle}
            </h2>
            <p className="text-xs text-gray-300">
              {settings.salesTeamSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectSalesRep('')}
            className="self-start md:self-auto px-3.5 py-2 rounded-lg bg-[#161923] hover:bg-[#1f2433] border border-[#2d3345] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-red-400" />
            <span>General Quotation Desk</span>
          </button>
        </div>

        {salesTeam.length === 0 ? (
          <div className="bg-[#12141c] border border-[#242938] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white">
                  {settings.companyName} Quotation &amp; Sales Desk
                </h3>
                <p className="text-xs text-gray-400 max-w-xl">
                  Submit a quotation enquiry online to receive your official BWP quotation by email or WhatsApp.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={buildWhatsAppUrl(
                  'Hello RY AGRI Botswana Sales Desk, I would like to request a machinery quotation.',
                  settings.whatsappDisplay
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp {settings.whatsappDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => onSelectSalesRep('')}
                className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Send Enquiry</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {salesTeam.map((rep) => {
              const isSelected = selectedSalesRepId === rep.id;
              const firstName = rep.displayName.split(' ')[0] || rep.displayName;
              const waHref = rep.whatsappUrl
                ? rep.whatsappUrl.includes('?')
                  ? rep.whatsappUrl
                  : `${rep.whatsappUrl}?text=${encodeURIComponent(
                      `Hello ${rep.displayName} (${settings.companyName}), I would like assistance with agricultural machinery.`
                    )}`
                : '';

              return (
                <div
                  key={rep.id}
                  className={`bg-[#12141c] rounded-xl p-3.5 border flex flex-col justify-between gap-3 shadow-md transition-all ${
                    isSelected
                      ? 'border-red-500 ring-1 ring-red-500/40'
                      : 'border-[#242938] hover:border-red-600/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {rep.photoUrl ? (
                      <img
                        src={rep.photoUrl}
                        alt={rep.displayName}
                        className="w-14 h-14 rounded-xl object-cover object-top bg-[#161924] border border-[#2b3144] shrink-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-red-950/90 border border-red-800/80 flex items-center justify-center text-sm font-black text-red-300 shrink-0">
                        {getInitials(rep.displayName)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h3 className="text-sm font-bold text-white leading-tight truncate">
                        {rep.displayName}
                      </h3>
                      <p className="text-[11px] font-semibold text-red-400 truncate">
                        {rep.title}
                      </p>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                        <span className="truncate">{rep.branch}</span>
                      </p>
                      {rep.whatsapp && (
                        <p className="text-[10px] text-gray-400 tabular-nums truncate">
                          WA: {rep.whatsapp}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => onSelectSalesRep(rep.id)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <FileText className="w-3 h-3 shrink-0" />
                      <span>Quote ({firstName})</span>
                    </button>

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2.5 rounded-lg bg-[#10261a] hover:bg-emerald-700 border border-emerald-800/70 text-emerald-300 hover:text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3 h-3 shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
