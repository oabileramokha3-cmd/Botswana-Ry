import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import type { SiteSettings } from '../types';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface FaqSectionProps {
  siteSettings?: SiteSettings;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ siteSettings }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const settings = resolveSiteSettings(siteSettings);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-16 sm:py-20 bg-[#0e1016] border-t border-[#1e222e]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{settings.faqBadge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            {settings.faqTitle}
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            {settings.faqSubtitle}
          </p>
        </div>

        <div className="space-y-3">
          {settings.faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-[#13151f] border border-[#242938] rounded-xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#181c2a] transition-colors"
                >
                  <span className="text-sm sm:text-base font-bold text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-red-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-gray-300 leading-relaxed border-t border-[#1f2434] pt-3 animate-in fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
