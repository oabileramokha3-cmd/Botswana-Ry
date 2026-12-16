import React from 'react';
import {
  FileText,
  MapPin,
  MessageCircle,
  UserCheck,
  Users,
} from 'lucide-react';
import type { SalesRepPublic } from '../types';
import { RY_AGRI_CONTACT, buildWhatsAppUrl } from '../utils/contact';

interface SalesTeamSectionProps {
  salesTeam: SalesRepPublic[];
  selectedSalesRepId: string;
  onSelectSalesRep: (repId: string) => void;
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
}) => {
  return (
    <section
      id="sales-team"
      className="scroll-mt-28 py-16 sm:py-20 bg-[#0b0c10] border-t border-[#1e222e]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-12 border-b border-[#1f2330] pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              <span>Dedicated Sales Consultants</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
              MEET OUR BOTSWANA SALES TEAM
            </h2>
            <p className="text-xs sm:text-sm text-gray-300">
              Message a sales consultant directly on WhatsApp, route your quotation enquiry straight to your preferred representative, or send a general dealership enquiry to our Mmamashia quotation desk.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectSalesRep('')}
            className="self-start lg:self-auto px-4 py-2.5 rounded-lg bg-[#161923] hover:bg-[#1f2433] border border-[#2d3345] text-xs font-bold text-white flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-red-400" />
            <span>Use General Quotation Desk</span>
          </button>
        </div>

        {salesTeam.length === 0 ? (
          <div className="bg-[#12141c] border border-[#242938] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center shrink-0">
                <UserCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  RY AGRI Botswana Quotation &amp; Sales Desk
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 max-w-2xl">
                  Submit a quotation enquiry online to receive an official BWP quotation by email or WhatsApp from our Mmamashia Main Warehouse and regional inventory teams in Kang, Francistown, and Palapye.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppUrl('Hello RY AGRI Botswana Sales Desk, I would like to request a machinery quotation.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp {RY_AGRI_CONTACT.whatsappDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => onSelectSalesRep('')}
                className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>Send Quotation Enquiry</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {salesTeam.map((rep) => {
              const isSelected = selectedSalesRepId === rep.id;
              const firstName = rep.displayName.split(' ')[0] || rep.displayName;
              const waHref = rep.whatsappUrl
                ? rep.whatsappUrl.includes('?')
                  ? rep.whatsappUrl
                  : `${rep.whatsappUrl}?text=${encodeURIComponent(
                      `Hello ${rep.displayName} (RY AGRI Botswana), I would like assistance with agricultural machinery.`
                    )}`
                : '';

              return (
                <div
                  key={rep.id}
                  className={`bg-[#12141c] rounded-2xl overflow-hidden border flex flex-col justify-between shadow-xl transition-all ${
                    isSelected
                      ? 'border-red-500 ring-1 ring-red-500/40'
                      : 'border-[#242938] hover:border-red-600/50'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-[#161924] border-b border-[#202534] overflow-hidden flex items-center justify-center">
                      {rep.photoUrl ? (
                        <img
                          src={rep.photoUrl}
                          alt={rep.displayName}
                          className="w-full h-full object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 text-gray-300">
                          <div className="w-16 h-16 rounded-full bg-red-950/90 border border-red-800/80 flex items-center justify-center text-xl font-black text-red-300">
                            {getInitials(rep.displayName)}
                          </div>
                        </div>
                      )}
                      <div className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md border border-white/10 rounded-md px-2.5 py-1 text-[11px] font-semibold text-gray-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                        <span className="truncate max-w-[180px]">{rep.branch}</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-1.5">
                      <h3 className="text-base font-bold text-white leading-snug">
                        {rep.displayName}
                      </h3>
                      <p className="text-xs font-semibold text-red-400">{rep.title}</p>
                      {rep.whatsapp && (
                        <p className="text-[11px] text-gray-400 tabular-nums pt-1">
                          WhatsApp: {rep.whatsapp}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSalesRep(rep.id)}
                      className="w-full py-2.5 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Request Quote from {firstName}</span>
                    </button>

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-lg bg-[#10261a] hover:bg-emerald-700 border border-emerald-800/70 text-emerald-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Chat on WhatsApp</span>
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
