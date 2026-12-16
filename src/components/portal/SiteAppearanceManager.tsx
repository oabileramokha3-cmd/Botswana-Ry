import React, { useState } from 'react';
import { Image as ImageIcon, RotateCcw, Save, Upload } from 'lucide-react';
import type { SiteSettings } from '../../types';
import { updateSiteSettings, uploadMachineryImage } from '../../services/api';

interface SiteAppearanceManagerProps {
  token: string;
  siteSettings: SiteSettings;
  onSiteSettingsUpdated: (next: SiteSettings) => void;
  onToast: (msg: string) => void;
}

const DEFAULT_HERO = '/assets/catalog/field-tractor-trailer.jpg';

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
    label: 'Combine Harvester in Crop',
    url: '/assets/catalog/combine-harvester-crop.jpg',
  },
];

export const SiteAppearanceManager: React.FC<SiteAppearanceManagerProps> = ({
  token,
  siteSettings,
  onSiteSettingsUpdated,
  onToast,
}) => {
  const [heroUrl, setHeroUrl] = useState(siteSettings.heroBackgroundUrl || DEFAULT_HERO);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadBackground = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (file.size > 8 * 1024 * 1024) {
      setError('Image exceeds the 8MB upload limit.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Unable to read selected image file.'));
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await uploadMachineryImage(token, dataUrl);
      setHeroUrl(publicUrl);
      const { siteSettings: saved } = await updateSiteSettings(token, {
        heroBackgroundUrl: publicUrl,
      });
      onSiteSettingsUpdated(saved);
      onToast('Uploaded and published new website heading background picture.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload background image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const { siteSettings: saved } = await updateSiteSettings(token, {
        heroBackgroundUrl: heroUrl.trim() || DEFAULT_HERO,
      });
      setHeroUrl(saved.heroBackgroundUrl);
      onSiteSettingsUpdated(saved);
      onToast('Saved website heading background picture.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save website header background.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setError(null);
    setSaving(true);
    try {
      const { siteSettings: saved } = await updateSiteSettings(token, {
        heroBackgroundUrl: DEFAULT_HERO,
      });
      setHeroUrl(saved.heroBackgroundUrl);
      onSiteSettingsUpdated(saved);
      onToast('Restored default heading background picture.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset background picture.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222736] pb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-red-400" />
              <span>Website Heading / Hero Banner Picture</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Upload a wide landscape photo (JPG, PNG, or WEBP) to change the background picture behind the main headline on the public website.
            </p>
          </div>

          <label className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-2 shrink-0">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload & Publish Photo'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploading || saving}
              onChange={handleUploadBackground}
              className="hidden"
            />
          </label>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Live Banner Preview */}
        <div className="relative rounded-2xl overflow-hidden border border-[#262c3d] bg-[#090a0d] h-56 sm:h-72">
          <img
            src={heroUrl || DEFAULT_HERO}
            alt="Website heading background preview"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/80 to-transparent" />
          <div className="absolute inset-0 p-6 flex flex-col justify-end">
            <span className="text-[11px] uppercase font-bold tracking-wider text-red-400">
              Live Storefront Preview
            </span>
            <div className="text-xl sm:text-3xl font-black text-white font-heading leading-tight mt-1">
              BUILT FOR BOTSWANA&apos;S EARTH. POWERED BY RY AGRI.
            </div>
          </div>
        </div>

        {/* Preset Gallery */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-300">Quick Catalog Presets</div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESET_HERO_PHOTOS.map((preset) => {
              const selected = heroUrl === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setHeroUrl(preset.url)}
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

        {/* URL & Save Form */}
        <form onSubmit={handleSaveSettings} className="space-y-3 text-xs pt-2 border-t border-[#222736]">
          <div>
            <label className="block font-semibold text-gray-300 mb-1">
              Heading Background Image Path or URL
            </label>
            <input
              type="text"
              value={heroUrl}
              onChange={(e) => setHeroUrl(e.target.value)}
              placeholder="/uploads/... or https://..."
              className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={saving || uploading}
              onClick={handleResetDefault}
              className="px-4 py-2.5 rounded-lg bg-[#181c28] hover:bg-[#222838] border border-[#2d3345] text-gray-200 font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>

            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Heading Picture'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
