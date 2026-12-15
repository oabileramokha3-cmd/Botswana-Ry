import React from 'react';
import { MapPin, Phone, Warehouse, MessageCircle } from 'lucide-react';
import { BOTSWANA_BRANCHES } from '../data/inventory';
import type { BranchLocation } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';

interface BotswanaRegionsProps {
  branches?: BranchLocation[];
}

export const BotswanaRegions: React.FC<BotswanaRegionsProps> = ({
  branches = BOTSWANA_BRANCHES,
}) => {
  return (
    <section id="locations" className="scroll-mt-28 py-16 sm:py-20 bg-[#0a0b0e] border-t border-[#1e222e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            Nationwide Presence
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            STRATEGIC DEPOTS &amp; SERVICE CENTRES IN BOTSWANA
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            From our head office in Mmamashia to our rapid grain response depot in Pandamatenga, RY AGRI provides physical inventory, spares, and factory tooling close to your fields.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {branches.map((branch, i) => (
            <div
              key={i}
              className="bg-[#12141c] border border-[#242938] rounded-2xl p-6 flex flex-col justify-between shadow-xl hover:border-red-600/50 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center font-bold">
                    <Warehouse className="w-5 h-5" />
                  </div>
                  {branch.isHQ && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-600 text-white">
                      Dealership HQ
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
                    <a href={`tel:${branch.phone}`} className="text-red-400 font-semibold hover:underline tabular-nums">
                      {branch.phone}
                    </a>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-400 flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-emerald-400" />
                      WhatsApp:
                    </span>
                    <a
                      href={buildWhatsAppUrl(`Hello RY AGRI Botswana (${branch.name}), I would like assistance.`, branch.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-semibold hover:underline tabular-nums"
                    >
                      {branch.whatsapp}
                    </a>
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
          ))}
        </div>
      </div>
    </section>
  );
};
