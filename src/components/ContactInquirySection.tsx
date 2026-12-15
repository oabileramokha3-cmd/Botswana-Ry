import React, { useState } from 'react';
import { 
  Send, 
  CheckCircle2, 
  FileText, 
  Phone, 
  MapPin, 
  MessageCircle, 
  Printer, 
  Building, 
  Calendar,
  Sparkles,
  ShieldCheck,
  Download
} from 'lucide-react';
import { INVENTORY_ITEMS, BOTSWANA_DISTRICTS } from '../data/inventory';
import { InquiryFormData, MachineryItem } from '../types';

interface ContactInquirySectionProps {
  selectedMachine: MachineryItem | null;
  onClearSelectedMachine: () => void;
  prefilledNotes?: string;
}

export const ContactInquirySection: React.FC<ContactInquirySectionProps> = ({
  selectedMachine,
  onClearSelectedMachine,
  prefilledNotes = '',
}) => {
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    phone: '',
    email: '',
    district: BOTSWANA_DISTRICTS[0],
    farmingType: 'Commercial Arable',
    machineryId: selectedMachine?.id || '',
    machineryName: selectedMachine?.name || '',
    inquiryType: 'Instant Price Quote',
    notes: prefilledNotes,
  });

  const [submittedQuote, setSubmittedQuote] = useState<{
    referenceId: string;
    date: string;
    item: MachineryItem | undefined;
    data: InquiryFormData;
  } | null>(null);

  // Sync selected machine if changed from external clicks
  React.useEffect(() => {
    if (selectedMachine) {
      setFormData((prev) => ({
        ...prev,
        machineryId: selectedMachine.id,
        machineryName: selectedMachine.name,
      }));
    }
  }, [selectedMachine]);

  React.useEffect(() => {
    if (prefilledNotes) {
      setFormData((prev) => ({
        ...prev,
        notes: prefilledNotes,
        inquiryType: 'CEDA / NDB Pro-Forma Invoice',
      }));
    }
  }, [prefilledNotes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `RY-BW-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const matched = INVENTORY_ITEMS.find((it) => it.id === formData.machineryId);
    
    setSubmittedQuote({
      referenceId: ref,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      item: matched,
      data: { ...formData },
    });
  };

  const formatPula = (amount?: number) => {
    if (!amount) return 'Price Upon Specification';
    return `P ${amount.toLocaleString('en-US')}`;
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#0a0b0f] border-t border-[#1f2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            Direct Dealership Inquiries &amp; Quotations
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            REQUEST OFFICIAL QUOTE OR PRO-FORMA INVOICE
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            Get an instant official quotation valid for commercial bank purchase or CEDA/NDB loan submissions. Complete nationwide field demonstrations available.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details & Headquarters Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building className="w-5 h-5 text-red-500" />
                <span>RY AGRI Dealership Headquarters</span>
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Central Showroom &amp; Heavy Yard:</span>
                    <span className="text-gray-300">Plot 20562, Gaborone West Industrial, Gaborone, Botswana</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Pandamatenga Commercial Hub:</span>
                    <span className="text-gray-300">Plot 14, Commercial Farms Depot, Chobe District</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Direct Sales Hotline:</span>
                    <a href="tel:+2673951200" className="text-red-400 font-semibold hover:underline">
                      +267 395 1200
                    </a>
                    <span className="text-gray-400 block">Mobile / WhatsApp: +267 72 345 678</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Operating Hours:</span>
                    <span className="text-gray-300">Monday - Friday: 07:30 - 17:00</span>
                    <span className="text-gray-400 block">Saturday: 08:00 - 13:00 (Harvest On-Call)</span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Quick Chat Card */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-[#102319] to-[#0c1811] border border-emerald-800/60 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-300 block">Need Instant Assistance?</span>
                  <span className="text-[11px] text-gray-300">Chat directly with a sales engineer on WhatsApp.</span>
                </div>
                <a
                  href="https://wa.me/26772345678?text=Hello%20RY%20AGRI%20Botswana%2C%20I%20am%20inquiring%20about%20farming%20machinery."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Trust Assurances */}
            <div className="bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 space-y-3 text-xs text-gray-300">
              <div className="flex items-center gap-2 text-white font-bold">
                <ShieldCheck className="w-4 h-4 text-red-500" />
                <span>Accreditation &amp; Delivery Promise</span>
              </div>
              <ul className="space-y-2 text-gray-300 text-[11px] list-disc list-inside">
                <li>Pre-approval documentation provided within 24 hours for CEDA &amp; NDB.</li>
                <li>Free operator calibration and safety handover on your farm.</li>
                <li>Zero import duties / VAT exemption processing support for registered farmers.</li>
              </ul>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 sm:p-8 shadow-2xl">
            {submittedQuote ? (
              /* Success Pro-Forma Screen */
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-[#151926] border border-emerald-800/60 rounded-xl p-5 text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-bold text-white">Quotation Generated Successfully</h3>
                  <p className="text-xs text-gray-300">
                    Your reference ID is <strong className="text-red-400 font-mono">{submittedQuote.referenceId}</strong>.
                    An official pro-forma copy has been queued for dispatch to <strong>{submittedQuote.data.email || submittedQuote.data.phone}</strong>.
                  </p>
                </div>

                {/* Printable Pro-Forma Summary Slip */}
                <div className="bg-[#0b0c10] border border-[#252a3a] rounded-xl p-5 space-y-4 text-xs font-mono">
                  <div className="flex items-center justify-between border-b border-[#222634] pb-3 font-sans">
                    <div>
                      <span className="font-extrabold text-white text-base">RY AGRI BOTSWANA</span>
                      <span className="text-[10px] text-gray-400 block">Registered Agricultural Dealer</span>
                    </div>
                    <div className="text-right text-[11px]">
                      <span className="text-gray-400">Date: {submittedQuote.date}</span>
                      <span className="text-red-400 font-bold block">Ref: {submittedQuote.referenceId}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-sans">
                    <div>
                      <span className="text-gray-400 block">Prepared For:</span>
                      <span className="text-white font-semibold">{submittedQuote.data.fullName}</span>
                      <span className="text-gray-300 block">{submittedQuote.data.phone}</span>
                      <span className="text-gray-400 block">{submittedQuote.data.district}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Farming Profile:</span>
                      <span className="text-white font-semibold">{submittedQuote.data.farmingType}</span>
                      <span className="text-emerald-400 block">{submittedQuote.data.inquiryType}</span>
                    </div>
                  </div>

                  {submittedQuote.item ? (
                    <div className="border-t border-b border-[#222634] py-3 space-y-1 font-sans">
                      <div className="flex justify-between text-xs font-bold text-white">
                        <span>{submittedQuote.item.name} ({submittedQuote.item.model})</span>
                        <span>{formatPula(submittedQuote.item.priceBWP)}</span>
                      </div>
                      <div className="text-[11px] text-gray-400 flex justify-between">
                        <span>Condition: {submittedQuote.item.condition} &middot; Warranty: {submittedQuote.item.specs.warranty}</span>
                        <span>VAT Inclusive (0% Agri / 14%)</span>
                      </div>
                    </div>
                  ) : (
                    <div className="border-t border-b border-[#222634] py-3 font-sans text-gray-300">
                      General machinery and implement package inquiry.
                    </div>
                  )}

                  {submittedQuote.data.notes && (
                    <div className="text-[11px] font-sans text-gray-400 bg-[#141724] p-3 rounded-lg">
                      <span className="font-bold text-gray-300 block mb-0.5">Notes / Financing specifications:</span>
                      {submittedQuote.data.notes}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 font-sans">
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-lg bg-[#1c202e] hover:bg-[#272d40] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Pro-Forma Summary</span>
                    </button>

                    <a
                      href={`https://wa.me/26772345678?text=Hello%20RY%20AGRI%2C%20my%20Quotation%20Ref%20is%20${submittedQuote.referenceId}%20for%20${encodeURIComponent(submittedQuote.data.machineryName || 'Machinery')}.%20Please%20assist.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send to Sales on WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="text-center pt-2">
                  <button
                    onClick={() => setSubmittedQuote(null)}
                    className="text-xs text-red-400 hover:underline cursor-pointer"
                  >
                    &larr; Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              /* Inquiry Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Equipment Selected Banner */}
                {selectedMachine ? (
                  <div className="p-3.5 rounded-xl bg-[#1b1e2a] border border-red-700/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedMachine.images[0]}
                        alt={selectedMachine.name}
                        className="w-12 h-12 object-cover rounded-lg shrink-0"
                      />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-red-400">
                          Selected Machine for Quotation
                        </span>
                        <div className="text-xs sm:text-sm font-bold text-white">
                          {selectedMachine.name}
                        </div>
                        <div className="text-[11px] text-gray-300">
                          {formatPula(selectedMachine.priceBWP)} &middot; {selectedMachine.condition}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClearSelectedMachine}
                      className="text-xs text-gray-400 hover:text-white underline cursor-pointer shrink-0"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">
                      Choose Machine / Equipment of Interest
                    </label>
                    <select
                      value={formData.machineryId}
                      onChange={(e) => {
                        const it = INVENTORY_ITEMS.find((x) => x.id === e.target.value);
                        setFormData({
                          ...formData,
                          machineryId: e.target.value,
                          machineryName: it?.name || '',
                        });
                      }}
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    >
                      <option value="">-- General Inquiry / Whole Implements Package --</option>
                      {INVENTORY_ITEMS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.condition} - {formatPula(item.priceBWP)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Inquiry Type */}
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Purpose of Inquiry
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    {[
                      'Instant Price Quote',
                      'CEDA / NDB Pro-Forma Invoice',
                      'Book a Farm Demonstration',
                      'Spare Parts & Attachments',
                    ].map((type) => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setFormData({ ...formData, inquiryType: type as any })}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                          formData.inquiryType === type
                            ? 'bg-red-950/50 border-red-500 text-white font-bold'
                            : 'bg-[#171a25] border-[#292f40] text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Full Name / Entity *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Oabile Ramokha"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +267 72 345 678"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                {/* Email & District */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. farmer@gmail.com"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Farm District in Botswana *
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    >
                      {BOTSWANA_DISTRICTS.map((dist, i) => (
                        <option key={i} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Farming Operation Profile */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Farming Operation Profile
                  </label>
                  <select
                    value={formData.farmingType}
                    onChange={(e) => setFormData({ ...formData, farmingType: e.target.value as any })}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="Commercial Arable">Commercial Arable (Sorghum, Maize, Sunflower, Soybeans)</option>
                    <option value="Horticulture">Horticulture &amp; Irrigated Vegetables (Tuli Block, etc.)</option>
                    <option value="Cattle Ranching">Cattle Ranching &amp; Feedlotting (Ghanzi, Sandveld)</option>
                    <option value="Smallholder / Communal">Smallholder / Communal Lands</option>
                    <option value="Contractor">Agricultural Contractor / Custom Tillage Crew</option>
                  </select>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Specific Farm Requirements / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Provide any details such as total hectare acreage, soil condition, or required implements to bundle..."
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry &amp; Generate Pro-Forma</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
