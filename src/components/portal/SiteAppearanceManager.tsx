import React, { useEffect, useState } from 'react';
import {
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CustomerReview, SiteSettings } from '../../types';
import {
  deleteCustomerReview,
  updateSiteSettings,
  uploadMachineryImage,
} from '../../services/api';
import { DEFAULT_SITE_SETTINGS, resolveSiteSettings } from '../../utils/siteDefaults';

interface SiteAppearanceManagerProps {
  token: string;
  siteSettings: SiteSettings;
  onSiteSettingsUpdated: (next: SiteSettings) => void;
  reviews?: CustomerReview[];
  onReviewsUpdated?: (next: CustomerReview[]) => void;
  onToast: (msg: string) => void;
}

type EditorTab = 'hero' | 'contact' | 'sections' | 'faqs' | 'reviews';

const PRESET_HERO_PHOTOS: { label: string; url: string }[] = [
  {
    label: 'Tractor & Heavy Trailer (Default)',
    url: '/assets/catalog/field-tractor-trailer.jpg',
  },
  {
    label: 'Mmamashia Yard & Machinery Showroom',
    url: '/assets/catalog/yard-showroom-aerial.jpg',
  },
  {
    label: '4WD Tractor Field Tillage',
    url: '/assets/catalog/tractor-field-1.jpg',
  },
  {
    label: 'Field Baler & Tractor Action',
    url: '/assets/catalog/field-baler-action.jpg',
  },
];

export const SiteAppearanceManager: React.FC<SiteAppearanceManagerProps> = ({
  token,
  siteSettings,
  onSiteSettingsUpdated,
  reviews = [],
  onReviewsUpdated,
  onToast,
}) => {
  const [activeEditorTab, setActiveEditorTab] = useState<EditorTab>('hero');
  const [draft, setDraft] = useState(() => resolveSiteSettings(siteSettings));
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(resolveSiteSettings(siteSettings));
  }, [siteSettings]);

  const updateField = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const readImageFile = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Unable to read selected image file.'));
      reader.readAsDataURL(file);
    });

  const handleUploadBackground = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (file.size > 8 * 1024 * 1024) {
      setError('Image exceeds the 8MB upload limit.');
      e.target.value = '';
      return;
    }

    setUploadingHero(true);
    try {
      const dataUrl = await readImageFile(file);
      const { publicUrl } = await uploadMachineryImage(token, dataUrl);
      const next = { ...draft, heroBackgroundUrl: publicUrl };
      setDraft(next);
      const { siteSettings: saved } = await updateSiteSettings(token, {
        heroBackgroundUrl: publicUrl,
      });
      onSiteSettingsUpdated(saved);
      onToast('Uploaded and published new website heading background picture.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload background image.');
    } finally {
      setUploadingHero(false);
      e.target.value = '';
    }
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (file.size > 8 * 1024 * 1024) {
      setError('Logo image exceeds the 8MB upload limit.');
      e.target.value = '';
      return;
    }

    setUploadingLogo(true);
    try {
      const dataUrl = await readImageFile(file);
      const { publicUrl } = await uploadMachineryImage(token, dataUrl);
      const next = { ...draft, logoUrl: publicUrl };
      setDraft(next);
      const { siteSettings: saved } = await updateSiteSettings(token, {
        logoUrl: publicUrl,
      });
      onSiteSettingsUpdated(saved);
      onToast('Uploaded and published new company logo.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload company logo.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const { siteSettings: saved } = await updateSiteSettings(token, {
        ...draft,
        heroBackgroundUrl: draft.heroBackgroundUrl.trim() || DEFAULT_SITE_SETTINGS.heroBackgroundUrl,
        logoUrl: draft.logoUrl.trim() || DEFAULT_SITE_SETTINGS.logoUrl,
      });
      onSiteSettingsUpdated(saved);
      onToast('All website changes saved and published live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save website settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setError(null);
    setSaving(true);
    try {
      const { siteSettings: saved } = await updateSiteSettings(token, {
        resetToDefaults: true,
      });
      setDraft(resolveSiteSettings(saved));
      onSiteSettingsUpdated(saved);
      onToast('Restored all website text, FAQs, and pictures to dealership defaults.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset website settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setDeletingReviewId(reviewId);
    setError(null);
    try {
      await deleteCustomerReview(token, reviewId);
      onReviewsUpdated?.(reviews.filter((r) => r.id !== reviewId));
      onToast('Removed customer review from the public website.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete review.');
    } finally {
      setDeletingReviewId(null);
    }
  };

  const updateServiceCard = (
    idx: number,
    field: 'title' | 'description' | 'highlight',
    value: string
  ) => {
    const nextCards = draft.serviceCards.map((card, i) =>
      i === idx ? { ...card, [field]: value } : card
    );
    updateField('serviceCards', nextCards);
  };

  const updateFaq = (idx: number, field: 'question' | 'answer', value: string) => {
    const nextFaqs = draft.faqs.map((faq, i) =>
      i === idx ? { ...faq, [field]: value } : faq
    );
    updateField('faqs', nextFaqs);
  };

  const addFaq = () => {
    updateField('faqs', [
      ...draft.faqs,
      { question: 'New Question?', answer: 'Enter answer here...' },
    ]);
  };

  const removeFaq = (idx: number) => {
    updateField(
      'faqs',
      draft.faqs.filter((_, i) => i !== idx)
    );
  };

  const busy = saving || uploadingHero || uploadingLogo;

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Bar */}
      <div className="bg-[#11141c] border border-[#222736] rounded-xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: 'hero' as EditorTab, label: 'Hero & Branding', icon: <ImageIcon className="w-3.5 h-3.5" /> },
            { id: 'contact' as EditorTab, label: 'Contacts & Socials', icon: <Phone className="w-3.5 h-3.5" /> },
            { id: 'sections' as EditorTab, label: 'Sections, Cards & Footer', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'faqs' as EditorTab, label: `FAQs (${draft.faqs.length})`, icon: <HelpCircle className="w-3.5 h-3.5" /> },
            { id: 'reviews' as EditorTab, label: `Reviews (${reviews.length})`, icon: <MessageSquare className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveEditorTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeEditorTab === tab.id
                  ? 'bg-red-600 text-white'
                  : 'bg-[#171b26] text-gray-300 hover:text-white border border-[#272d3e]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            disabled={busy}
            onClick={handleResetAll}
            className="px-3.5 py-2 rounded-lg bg-[#181c28] hover:bg-[#222838] border border-[#2d3345] text-gray-200 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          {activeEditorTab !== 'reviews' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSaveAll()}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Website Changes'}</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* TAB 1: Hero & Branding */}
      {activeEditorTab === 'hero' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-6 space-y-5 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222736] pb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-red-400" />
                  <span>Hero Banner Picture, Logo &amp; Main Headline</span>
                </h3>
                <p className="text-gray-400 mt-0.5">
                  Customize the company logo, hero background photo, main headline, subtitle, and 2026 catalog link.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="px-3.5 py-2 rounded-lg bg-[#192030] hover:bg-[#232c42] border border-[#323a52] text-white font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-red-400" />
                  <span>{uploadingLogo ? 'Uploading Logo...' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy}
                    onChange={handleUploadLogo}
                    className="hidden"
                  />
                </label>
                <label className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingHero ? 'Uploading Photo...' : 'Upload Hero Background'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy}
                    onChange={handleUploadBackground}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Live Banner Preview */}
            <div className="relative rounded-2xl overflow-hidden border border-[#262c3d] bg-[#090a0d] h-52 sm:h-64">
              <img
                src={draft.heroBackgroundUrl || DEFAULT_SITE_SETTINGS.heroBackgroundUrl}
                alt="Website heading background preview"
                className="w-full h-full object-cover object-center opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/85 to-transparent" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="flex items-center gap-2 mb-1.5">
                  <img
                    src={draft.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl}
                    alt="Logo Preview"
                    className="h-7 w-auto rounded-full bg-white p-0.5"
                  />
                  <span className="text-[11px] uppercase font-bold tracking-wider text-red-300">
                    {draft.companyName} &middot; {draft.tagline}
                  </span>
                </div>
                <div className="text-xl sm:text-3xl font-black text-white font-heading leading-tight">
                  {draft.heroHeadlinePrefix}{' '}
                  <span className="text-red-500">{draft.heroHeadlineHighlight}</span>{' '}
                  {draft.heroHeadlineSuffix}
                </div>
              </div>
            </div>

            {/* Preset Gallery */}
            <div className="space-y-2">
              <div className="font-bold text-gray-300">Quick Hero Photo Presets</div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {PRESET_HERO_PHOTOS.map((preset) => {
                  const selected = draft.heroBackgroundUrl === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => updateField('heroBackgroundUrl', preset.url)}
                      className={`rounded-xl overflow-hidden border text-left transition-all cursor-pointer bg-[#151823] ${
                        selected
                          ? 'border-red-500 ring-1 ring-red-500/50'
                          : 'border-[#252b3b] hover:border-gray-500'
                      }`}
                    >
                      <div className="h-20 bg-[#0b0d12]">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2 text-[11px] font-semibold text-gray-200 truncate">
                        {preset.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#222736]">
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Company Name</label>
                <input
                  type="text"
                  value={draft.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Brand Tagline</label>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Logo Image Path / URL</label>
                <input
                  type="text"
                  value={draft.logoUrl}
                  onChange={(e) => updateField('logoUrl', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Hero Background Image Path / URL</label>
                <input
                  type="text"
                  value={draft.heroBackgroundUrl}
                  onChange={(e) => updateField('heroBackgroundUrl', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Headline Line 1 (White)</label>
                <input
                  type="text"
                  value={draft.heroHeadlinePrefix}
                  onChange={(e) => updateField('heroHeadlinePrefix', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Headline Highlight (Red)</label>
                <input
                  type="text"
                  value={draft.heroHeadlineHighlight}
                  onChange={(e) => updateField('heroHeadlineHighlight', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Headline Line 2</label>
                <input
                  type="text"
                  value={draft.heroHeadlineSuffix}
                  onChange={(e) => updateField('heroHeadlineSuffix', e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Hero Introduction Paragraph</label>
              <textarea
                rows={3}
                value={draft.heroDescription}
                onChange={(e) => updateField('heroDescription', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">2026 PDF Catalog Path or URL (leave blank to hide button)</label>
              <input
                type="text"
                value={draft.catalogPdfUrl}
                onChange={(e) => updateField('catalogPdfUrl', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: Contacts & Socials */}
      {activeEditorTab === 'contact' && (
        <form onSubmit={handleSaveAll} className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-6 space-y-4 text-xs">
          <div className="border-b border-[#222736] pb-3">
            <h3 className="text-sm font-bold text-white">Company Address, Phones, WhatsApp, Email &amp; Socials</h3>
            <p className="text-gray-400 mt-0.5">
              Changes here update the header banner, hero CTA, service desk, contact section, and footer simultaneously.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-300 mb-1">Head Office / Main Warehouse Address</label>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Office Phone Number</label>
              <input
                type="text"
                value={draft.phoneDisplay}
                onChange={(e) => updateField('phoneDisplay', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Main WhatsApp Number</label>
              <input
                type="text"
                value={draft.whatsappDisplay}
                onChange={(e) => updateField('whatsappDisplay', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Harvest Breakdown Hotline</label>
              <input
                type="text"
                value={draft.harvestHotline}
                onChange={(e) => updateField('harvestHotline', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Company Email Address</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Website Display Domain</label>
              <input
                type="text"
                value={draft.websiteDisplay}
                onChange={(e) => updateField('websiteDisplay', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Website URL (https://...)</label>
              <input
                type="url"
                value={draft.websiteUrl}
                onChange={(e) => updateField('websiteUrl', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-300 mb-1">Facebook Page URL (leave blank to hide)</label>
              <input
                type="url"
                value={draft.facebookUrl}
                onChange={(e) => updateField('facebookUrl', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Weekday Hours</label>
              <input
                type="text"
                value={draft.hoursWeekday}
                onChange={(e) => updateField('hoursWeekday', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Saturday Hours</label>
              <input
                type="text"
                value={draft.hoursSaturday}
                onChange={(e) => updateField('hoursSaturday', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: Sections, Cards & Footer */}
      {activeEditorTab === 'sections' && (
        <form onSubmit={handleSaveAll} className="space-y-6 text-xs">
          {/* Section Headings Editor */}
          {[
            {
              heading: 'Machinery Inventory Section',
              badgeKey: 'inventoryBadge' as const,
              titleKey: 'inventoryTitle' as const,
              subtitleKey: 'inventorySubtitle' as const,
            },
            {
              heading: 'Botswana Sales Team Section',
              badgeKey: 'salesTeamBadge' as const,
              titleKey: 'salesTeamTitle' as const,
              subtitleKey: 'salesTeamSubtitle' as const,
            },
            {
              heading: 'Parts & Mobile Field Service Section',
              badgeKey: 'servicesBadge' as const,
              titleKey: 'servicesTitle' as const,
              subtitleKey: 'servicesSubtitle' as const,
            },
            {
              heading: 'Warehouses & Depots Section',
              badgeKey: 'locationsBadge' as const,
              titleKey: 'locationsTitle' as const,
              subtitleKey: 'locationsSubtitle' as const,
            },
            {
              heading: 'Customer Reviews Section',
              badgeKey: 'reviewsBadge' as const,
              titleKey: 'reviewsTitle' as const,
              subtitleKey: 'reviewsSubtitle' as const,
            },
            {
              heading: 'Quotation & Contact Form Section',
              badgeKey: 'contactBadge' as const,
              titleKey: 'contactTitle' as const,
              subtitleKey: 'contactSubtitle' as const,
            },
          ].map((sec) => (
            <div
              key={sec.titleKey}
              className="bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-3"
            >
              <h4 className="text-sm font-bold text-white border-b border-[#222736] pb-2">
                {sec.heading}
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Section Badge</label>
                  <input
                    type="text"
                    value={draft[sec.badgeKey]}
                    onChange={(e) => updateField(sec.badgeKey, e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Section Heading</label>
                  <input
                    type="text"
                    value={draft[sec.titleKey]}
                    onChange={(e) => updateField(sec.titleKey, e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-300 mb-1">Section Description</label>
                  <textarea
                    rows={2}
                    value={draft[sec.subtitleKey]}
                    onChange={(e) => updateField(sec.subtitleKey, e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Parts & Service Cards */}
          <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white border-b border-[#222736] pb-2">
              Service &amp; Parts Feature Cards
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              {draft.serviceCards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-[#151924] border border-[#252b3d] rounded-xl p-4 space-y-2.5"
                >
                  <div className="text-[11px] font-bold text-red-400">Card #{idx + 1}</div>
                  <div>
                    <label className="block font-semibold text-gray-300 mb-1">Card Title</label>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => updateServiceCard(idx, 'title', e.target.value)}
                      className="w-full bg-[#10131b] border border-[#2e3446] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-300 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={card.description}
                      onChange={(e) => updateServiceCard(idx, 'description', e.target.value)}
                      className="w-full bg-[#10131b] border border-[#2e3446] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-300 mb-1">Bottom Highlight</label>
                    <input
                      type="text"
                      value={card.highlight}
                      onChange={(e) => updateServiceCard(idx, 'highlight', e.target.value)}
                      className="w-full bg-[#10131b] border border-[#2e3446] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CEDA/NDB & Footer Copy */}
          <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-white border-b border-[#222736] pb-2">
              Funding Note &amp; Footer Content
            </h4>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">CEDA / NDB / Bank Funding Notice</label>
              <input
                type="text"
                value={draft.fundingBadgeText}
                onChange={(e) => updateField('fundingBadgeText', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Footer About Paragraph</label>
              <textarea
                rows={2}
                value={draft.footerAboutText}
                onChange={(e) => updateField('footerAboutText', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Footer Locations &amp; Lineup Summary</label>
              <textarea
                rows={2}
                value={draft.footerLineupSummary}
                onChange={(e) => updateField('footerLineupSummary', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Footer Copyright Text</label>
              <input
                type="text"
                value={draft.footerCopyrightText}
                onChange={(e) => updateField('footerCopyrightText', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 4: FAQs Editor */}
      {activeEditorTab === 'faqs' && (
        <form onSubmit={handleSaveAll} className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222736] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Frequently Asked Questions (FAQ) Editor</h3>
              <p className="text-gray-400 mt-0.5">
                Edit section headers, modify existing answers, or add and remove FAQs shown on the storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={addFaq}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ Item</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pb-3 border-b border-[#1d2230]">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">FAQ Section Badge</label>
              <input
                type="text"
                value={draft.faqBadge}
                onChange={(e) => updateField('faqBadge', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">FAQ Section Title</label>
              <input
                type="text"
                value={draft.faqTitle}
                onChange={(e) => updateField('faqTitle', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-300 mb-1">FAQ Section Subtitle</label>
              <input
                type="text"
                value={draft.faqSubtitle}
                onChange={(e) => updateField('faqSubtitle', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white"
              />
            </div>
          </div>

          <div className="space-y-3">
            {draft.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-[#151924] border border-[#252b3d] rounded-xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-red-400">FAQ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    className="px-2 py-1 rounded bg-[#241317] hover:bg-red-950 border border-red-900/60 text-red-300 text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                  placeholder="Question..."
                  className="w-full bg-[#10131b] border border-[#2e3446] rounded-lg px-3 py-2 text-white font-semibold"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                  placeholder="Answer..."
                  className="w-full bg-[#10131b] border border-[#2e3446] rounded-lg px-3 py-2 text-gray-200"
                />
              </div>
            ))}
          </div>
        </form>
      )}

      {/* TAB 5: Customer Reviews Moderation */}
      {activeEditorTab === 'reviews' && (
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-6 space-y-4 text-xs">
          <div className="border-b border-[#222736] pb-3">
            <h3 className="text-sm font-bold text-white">Submitted Customer Reviews ({reviews.length})</h3>
            <p className="text-gray-400 mt-0.5">
              Customer reviews submitted on the public website appear here. As Admin, you can remove spam or unwanted reviews anytime.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div className="py-10 text-center text-gray-400">
              No customer reviews have been posted yet.
            </div>
          ) : (
            <div className="divide-y divide-[#1d2230]">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm">{rev.author}</span>
                      <span className="text-gray-400">&middot; {rev.location}</span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-300 leading-relaxed">&ldquo;{rev.text}&rdquo;</p>
                    {rev.equipmentPurchased && (
                      <div className="text-[11px] text-red-400 font-semibold">
                        Equipment: {rev.equipmentPurchased}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={deletingReviewId === rev.id}
                    onClick={() => handleDeleteReview(rev.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#241317] hover:bg-red-950 border border-red-900/60 text-red-300 font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deletingReviewId === rev.id ? 'Removing...' : 'Delete Review'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
