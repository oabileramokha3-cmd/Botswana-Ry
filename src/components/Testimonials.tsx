import React from 'react';
import { Star, ShieldCheck, MapPin, Quote } from 'lucide-react';
import { FARMER_REVIEWS } from '../data/inventory';

export const Testimonials: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 bg-[#0c0d12] border-t border-[#1e222e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Farmer Proof in Botswana
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            TRUSTED ACROSS BOTSWANA’S COMMERCIAL &amp; COMMUNAL SECTORS
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            Hear from commercial grain growers in Pandamatenga, arable farmers in Barolong, and cattle ranchers in Ghanzi who rely on RY AGRI machines daily.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {FARMER_REVIEWS.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#12141c] border border-[#242938] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xl relative overflow-hidden"
            >
              <div className="space-y-4">
                {/* Rating stars */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-gray-500">{rev.date}</span>
                </div>

                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed italic">
                  &ldquo;{rev.text}&rdquo;
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-[#1e222e] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{rev.author}</span>
                  <span className="text-[10px] bg-red-950 text-red-300 border border-red-800/80 px-2 py-0.5 rounded font-medium">
                    Verified Customer
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-gray-400">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{rev.location}</span>
                </div>
                <div className="text-[11px] text-red-400 font-semibold pt-1">
                  Equipment: {rev.equipmentPurchased}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
