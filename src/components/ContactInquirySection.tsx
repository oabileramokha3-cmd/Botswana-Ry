import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  FileText,
  Phone,
  MapPin,
  MessageCircle,
  Printer,
  Calendar,
  ShieldCheck,
  Mail,
  Facebook,
  Globe,
} from 'lucide-react';
import { INVENTORY_ITEMS, BOTSWANA_DISTRICTS } from '../data/inventory';
import type { InquiryFormData, MachineryItem } from '../types';
import { RY_AGRI_CONTACT, buildWhatsAppUrl } from '../utils/contact';
import { formatMachineryPrice, isStudioCutout } from '../utils/media';
import { submitInquiry } from '../services/api';

interface ContactInquirySectionProps {
  inventory?: MachineryItem[];
  selectedMachine: MachineryItem | null;
  onClearSelectedMachine: () => void;
  prefilledNotes?: string;
}

export const ContactInquirySection: React.FC<ContactInquirySectionProps> = ({
  inventory = INVENTORY_ITEMS,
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

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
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
        inquiryType: 'Pro-Forma Invoice (Bank / CEDA / NDB)',
      }));
    }
  }, [prefilledNotes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitInquiry(formData);
      const matched = inventory.find((it) => it.id === formData.machineryId);
      setSubmittedQuote({
        referenceId: result.referenceId,
        date: new Date(result.createdAt).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        item: matched,
        data: { ...formData },
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to send inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatPula = (item?: MachineryItem) => {
    if (!item) return 'Price Upon Specification';
    return formatMachineryPrice(item, 'Price Upon Specification');
  };

  return (
    <section id="contact" className="scroll-mt-28 py-16 sm:py-24 bg-[#0a0b0f] border-t border-[#1f2330] relative">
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
            Get an official quotation tailored for cash purchases or customers funded by CEDA, NDB, and commercial banks. Nationwide field demonstrations available.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details & Headquarters Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 px-1.5 py-1 rounded-full bg-white flex items-center justify-center shrink-0">
                    <img
                      src={RY_AGRI_CONTACT.logoUrl}
                      alt="RY AGRI Botswana Logo"
                      className="h-full w-auto object-contain rounded-full"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {RY_AGRI_CONTACT.companyName} HQ
                    </h3>
                    <span className="text-[11px] text-gray-400">
                      {RY_AGRI_CONTACT.tagline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Mmamashia Showroom &amp; Heavy Yard:</span>
                    <span className="text-gray-300">{RY_AGRI_CONTACT.address}</span>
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
                    <span className="font-bold text-white block">Direct Office &amp; WhatsApp Sales:</span>
                    <a href={RY_AGRI_CONTACT.phoneHref} className="text-red-400 font-semibold hover:underline tabular-nums">
                      {RY_AGRI_CONTACT.phoneDisplay}
                    </a>
                    <span className="text-gray-300 block tabular-nums">
                      WhatsApp / Mobile:{' '}
                      <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 font-semibold hover:underline"
                      >
                        {RY_AGRI_CONTACT.whatsappDisplay}
                      </a>
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Email &amp; Online Channels:</span>
                    <a href={RY_AGRI_CONTACT.emailHref} className="text-gray-200 hover:text-white hover:underline block">
                      {RY_AGRI_CONTACT.email}
                    </a>
                    <div className="flex items-center gap-3 mt-1">
                      <a
                        href={RY_AGRI_CONTACT.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-gray-300 hover:text-white"
                      >
                        <Globe className="w-3.5 h-3.5 text-red-400" />
                        <span>{RY_AGRI_CONTACT.websiteDisplay}</span>
                      </a>
                      <a
                        href={RY_AGRI_CONTACT.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                      >
                        <Facebook className="w-3.5 h-3.5" />
                        <span>Facebook Page</span>
                      </a>
                    </div>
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
                  <span className="text-xs font-bold text-emerald-300 block">
                    Chat on WhatsApp ({RY_AGRI_CONTACT.whatsappDisplay})
                  </span>
                  <span className="text-[11px] text-gray-300">Direct inquiries for tractors, spares &amp; implements.</span>
                </div>
                <a
                  href={buildWhatsAppUrl('Hello RY AGRI Botswana, I am inquiring about farming machinery.')}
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
                <span>Dealership Documentation &amp; Delivery Promise</span>
              </div>
              <ul className="space-y-2 text-gray-300 text-[11px] list-disc list-inside">
                <li>Official pro-forma invoices prepared within 24 hours for cash, bank, CEDA, and NDB-funded buyers.</li>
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
                    <div className="flex items-center gap-2.5">
                      <img
                        src={RY_AGRI_CONTACT.logoUrl}
                        alt="RY AGRI Botswana"
                        className="h-8 w-auto rounded-full bg-white p-0.5"
                      />
                      <div>
                        <span className="font-extrabold text-white text-base">RY AGRI BOTSWANA</span>
                        <span className="text-[10px] text-gray-400 block">
                          {RY_AGRI_CONTACT.address} &middot; {RY_AGRI_CONTACT.whatsappDisplay}
                        </span>
                      </div>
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
                        <span>{formatPula(submittedQuote.item)}</span>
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
                      href={buildWhatsAppUrl(
                        `Hello RY AGRI Botswana, my Quotation Ref is ${submittedQuote.referenceId} for ${submittedQuote.data.machineryName || 'Machinery'}. Please assist.`
                      )}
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
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
                    {submitError}
                  </div>
                )}
                {/* Equipment Selected Banner */}
                {selectedMachine ? (
                  <div className="p-3.5 rounded-xl bg-[#1b1e2a] border border-red-700/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-lg shrink-0 overflow-hidden ${
                          isStudioCutout(selectedMachine.images[0]) ? 'bg-white' : 'bg-[#0e1015]'
                        }`}
                      >
                        <img
                          src={selectedMachine.images[0]}
                          alt={selectedMachine.name}
                          className={
                            isStudioCutout(selectedMachine.images[0])
                              ? 'w-full h-full object-contain p-1'
                              : 'w-full h-full object-cover'
                          }
                        />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-red-400">
                          Selected Machine for Quotation
                        </span>
                        <div className="text-xs sm:text-sm font-bold text-white">
                          {selectedMachine.name}
                        </div>
                        <div className="text-[11px] text-gray-300">
                          {formatPula(selectedMachine)} &middot; {selectedMachine.condition}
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
                        const it = inventory.find((x) => x.id === e.target.value);
                        setFormData({
                          ...formData,
                          machineryId: e.target.value,
                          machineryName: it?.name || '',
                        });
                      }}
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                    >
                      <option value="">-- General Inquiry / Whole Implements Package --</option>
                      {inventory.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.condition} - {formatPula(item)})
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
                      'Pro-Forma Invoice (Bank / CEDA / NDB)',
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
                      placeholder="e.g. +267 74 448 655"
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
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting ? 'Submitting Quotation...' : 'Submit Inquiry & Generate Pro-Forma'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
