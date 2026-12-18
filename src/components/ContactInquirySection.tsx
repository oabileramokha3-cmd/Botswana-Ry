import React, { useEffect, useState } from 'react';
import {
  Send,
  CheckCircle2,
  FileText,
  Phone,
  MapPin,
  MessageCircle,
  Calendar,
  ShieldCheck,
  Mail,
  Facebook,
  Globe,
  UserCheck,
} from 'lucide-react';
import { INVENTORY_ITEMS, BOTSWANA_DISTRICTS } from '../data/inventory';
import type { InquiryFormData, MachineryItem, SalesRepPublic, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/contact';
import { formatMachineryPrice, isStudioCutout } from '../utils/media';
import { resolveSiteSettings } from '../utils/siteDefaults';
import { submitInquiry } from '../services/api';

interface ContactInquirySectionProps {
  inventory?: MachineryItem[];
  salesTeam?: SalesRepPublic[];
  siteSettings?: SiteSettings;
  selectedSalesRepId: string;
  onSelectSalesRepId: (id: string) => void;
  selectedMachine: MachineryItem | null;
  onClearSelectedMachine: () => void;
}

export const ContactInquirySection: React.FC<ContactInquirySectionProps> = ({
  inventory = INVENTORY_ITEMS,
  salesTeam = [],
  siteSettings,
  selectedSalesRepId,
  onSelectSalesRepId,
  selectedMachine,
  onClearSelectedMachine,
}) => {
  const settings = resolveSiteSettings(siteSettings);
  const phoneHref = `tel:${settings.phoneDisplay.replace(/\s+/g, '')}`;
  const emailHref = `mailto:${settings.email}`;
  const whatsappHref = buildWhatsAppUrl(undefined, settings.whatsappDisplay);

  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    phone: '',
    email: '',
    district: BOTSWANA_DISTRICTS[0],
    farmingType: 'Commercial Arable',
    machineryId: selectedMachine?.id || '',
    machineryName: selectedMachine?.name || '',
    preferredSalesId: selectedSalesRepId || '',
    preferredSalesName: '',
    inquiryType: 'Instant Price Quote',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<{
    referenceId: string;
    date: string;
    assignedTo: string;
    salesRep?: SalesRepPublic;
    item: MachineryItem | undefined;
    data: InquiryFormData;
  } | null>(null);

  useEffect(() => {
    if (selectedMachine) {
      setFormData((prev) => ({
        ...prev,
        machineryId: selectedMachine.id,
        machineryName: selectedMachine.name,
      }));
    }
  }, [selectedMachine]);

  useEffect(() => {
    const matchedRep = salesTeam.find((rep) => rep.id === selectedSalesRepId);
    setFormData((prev) => ({
      ...prev,
      preferredSalesId: matchedRep ? matchedRep.id : '',
      preferredSalesName: matchedRep ? matchedRep.displayName : '',
    }));
  }, [selectedSalesRepId, salesTeam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const matchedRep = salesTeam.find((rep) => rep.id === selectedSalesRepId);
      const payload: InquiryFormData = {
        ...formData,
        preferredSalesId: matchedRep ? matchedRep.id : '',
        preferredSalesName: matchedRep ? matchedRep.displayName : '',
      };
      const result = await submitInquiry(payload);
      const matched = inventory.find((it) => it.id === formData.machineryId);
      setSubmittedQuote({
        referenceId: result.referenceId,
        date: new Date(result.createdAt).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        assignedTo:
          result.assignedTo ||
          (matchedRep ? `${matchedRep.displayName} (${matchedRep.branch})` : 'General Quotation Desk'),
        salesRep: matchedRep,
        item: matched,
        data: payload,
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

  const selectedRepObj = salesTeam.find((rep) => rep.id === selectedSalesRepId);

  return (
    <section
      id="contact"
      className="scroll-mt-28 py-16 sm:py-24 bg-[#0a0b0f] border-t border-[#1f2330] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>{settings.contactBadge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            {settings.contactTitle}
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            {settings.contactSubtitle}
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
                      src={settings.logoUrl}
                      alt={`${settings.companyName} Logo`}
                      className="h-full w-auto object-contain rounded-full"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {settings.companyName} HQ
                    </h3>
                    <span className="text-[11px] text-gray-400">
                      {settings.tagline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Mmamashia Main Warehouse &amp; Head Office:</span>
                    <span className="text-gray-300">{settings.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Regional Inventory Locations:</span>
                    <span className="text-gray-300">Kang, Botswana &middot; Francistown, Botswana &middot; Palapye, Botswana &middot; Oodi, Botswana (+267 71 810 774)</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Direct Office &amp; WhatsApp Sales:</span>
                    <a
                      href={phoneHref}
                      className="text-red-400 font-semibold hover:underline tabular-nums"
                    >
                      {settings.phoneDisplay}
                    </a>
                    <span className="text-gray-300 block tabular-nums">
                      WhatsApp / Mobile:{' '}
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 font-semibold hover:underline"
                      >
                        {settings.whatsappDisplay}
                      </a>
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Email &amp; Online Channels:</span>
                    <a
                      href={emailHref}
                      className="text-gray-200 hover:text-white hover:underline block"
                    >
                      {settings.email}
                    </a>
                    <div className="flex items-center gap-3 mt-1">
                      {settings.websiteUrl && (
                        <a
                          href={settings.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-gray-300 hover:text-white"
                        >
                          <Globe className="w-3.5 h-3.5 text-red-400" />
                          <span>{settings.websiteDisplay}</span>
                        </a>
                      )}
                      {settings.facebookUrl && (
                        <a
                          href={settings.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                        >
                          <Facebook className="w-3.5 h-3.5" />
                          <span>Facebook Page</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Operating Hours:</span>
                    <span className="text-gray-300">{settings.hoursWeekday}</span>
                    <span className="text-gray-400 block">{settings.hoursSaturday}</span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Quick Chat Card */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-[#102319] to-[#0c1811] border border-emerald-800/60 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-300 block">
                    Chat on WhatsApp ({settings.whatsappDisplay})
                  </span>
                  <span className="text-[11px] text-gray-300">
                    Direct inquiries for tractors, spares &amp; implements.
                  </span>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    'Hello RY AGRI Botswana, I am inquiring about farming machinery.',
                    settings.whatsappDisplay
                  )}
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
                <span>Quotation Delivery &amp; Handover Promise</span>
              </div>
              <ul className="space-y-2 text-gray-300 text-[11px] list-disc list-inside">
                <li>Your enquiry is logged immediately for our sales staff to prepare and send your quotation via Email or WhatsApp.</li>
                <li>{settings.fundingBadgeText} — official BWP pro-forma invoices prepared on request.</li>
                <li>Free operator calibration and safety handover on delivery.</li>
              </ul>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 sm:p-8 shadow-2xl">
            {submittedQuote ? (
              /* Confirmation View (No Printing) */
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-[#151926] border border-emerald-800/60 rounded-xl p-6 text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-bold text-white">Quotation Enquiry Submitted</h3>
                  <p className="text-xs text-gray-300 max-w-lg mx-auto">
                    Reference ID: <strong className="text-red-400 font-mono">{submittedQuote.referenceId}</strong>.
                    Your request has been sent to our dealership portal ({submittedQuote.assignedTo}). A sales consultant will prepare your official BWP quotation and send it to{' '}
                    <strong className="text-white">{submittedQuote.data.email}</strong> or via WhatsApp at{' '}
                    <strong className="text-white">{submittedQuote.data.phone}</strong>.
                  </p>
                </div>

                <div className="bg-[#0b0c10] border border-[#252a3a] rounded-xl p-5 space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222634] pb-3">
                    <div>
                      <span className="text-[11px] text-gray-400 block">Enquiry Summary</span>
                      <span className="font-bold text-white text-sm">
                        {submittedQuote.data.fullName}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 text-[11px] block">{submittedQuote.date}</span>
                      <span className="text-red-400 font-mono font-bold">{submittedQuote.referenceId}</span>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-gray-400 block">Email for Quotation:</span>
                      <span className="text-white font-semibold">{submittedQuote.data.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Phone / WhatsApp:</span>
                      <span className="text-white font-semibold tabular-nums">{submittedQuote.data.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Assigned To:</span>
                      <span className="text-emerald-400 font-semibold">{submittedQuote.assignedTo}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Requested Equipment:</span>
                      <span className="text-white font-semibold">
                        {submittedQuote.item
                          ? `${submittedQuote.item.name} (${submittedQuote.item.model})`
                          : 'General Machinery / Implements Enquiry'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#222634]">
                    <a
                      href={
                        submittedQuote.salesRep?.whatsappUrl
                          ? submittedQuote.salesRep.whatsappUrl
                          : buildWhatsAppUrl(
                              `Hello RY AGRI Botswana, I submitted quotation enquiry ${submittedQuote.referenceId} (${submittedQuote.data.machineryName || 'Machinery'}).`,
                              settings.whatsappDisplay
                            )
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        {submittedQuote.salesRep
                          ? `Follow Up with ${submittedQuote.salesRep.displayName} on WhatsApp`
                          : 'Follow Up on WhatsApp'}
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedQuote(null);
                        setFormData((prev) => ({
                          ...prev,
                          notes: '',
                        }));
                      }}
                      className="px-4 py-2.5 rounded-lg bg-[#1a1e2a] hover:bg-[#242a3a] text-gray-200 text-xs font-semibold cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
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

                {/* Preferred Sales Rep Routing */}
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-red-400" />
                    <span>Send Enquiry To (Sales Person or General Desk)</span>
                  </label>
                  <select
                    value={selectedSalesRepId}
                    onChange={(e) => onSelectSalesRepId(e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="">General Dealership Quotation Desk (All Sales Staff)</option>
                    {salesTeam.map((rep) => (
                      <option key={rep.id} value={rep.id}>
                        {rep.displayName} — {rep.title} ({rep.branch})
                      </option>
                    ))}
                  </select>
                  {selectedRepObj && (
                    <p className="text-[11px] text-emerald-400 mt-1">
                      Routed directly to {selectedRepObj.displayName} ({selectedRepObj.branch}).
                    </p>
                  )}
                </div>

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
                    Purpose of Enquiry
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
                        onClick={() =>
                          setFormData({
                            ...formData,
                            inquiryType: type as InquiryFormData['inquiryType'],
                          })
                        }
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
                      Email Address (for quotation) *
                    </label>
                    <input
                      type="email"
                      required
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
                        <option key={i} value={dist}>
                          {dist}
                        </option>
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
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        farmingType: e.target.value as InquiryFormData['farmingType'],
                      })
                    }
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
                    placeholder="Provide any details such as preferred delivery warehouse (Mmamashia, Kang, Francistown, Palapye, Oodi), funding source (Cash, CEDA, NDB, Bank), or implements to bundle..."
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
                  <span>{submitting ? 'Sending Enquiry...' : 'Submit Quotation Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
