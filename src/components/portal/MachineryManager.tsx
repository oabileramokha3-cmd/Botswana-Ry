import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Pencil,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { MachineryCategory, MachineryItem, PortalRole } from '../../types';
import {
  createMachineryItem,
  deleteMachineryItem,
  updateMachineryItem,
  uploadMachineryImage,
} from '../../services/api';

import {
  formatMachineryPrice,
  isStudioCutout,
} from '../../utils/media';

interface MachineryManagerProps {
  token: string;
  role: PortalRole;
  inventory: MachineryItem[];
  onInventoryUpdated: (nextInventory: MachineryItem[]) => void;
  onToast: (msg: string) => void;
}

const CATEGORIES: { value: MachineryCategory; label: string }[] = [
  { value: 'tractors', label: 'Tractors' },
  { value: 'loaders', label: 'Loaders & Excavators' },
  { value: 'tillage', label: 'Tillage & Implements' },
  { value: 'planting', label: 'Planters & Seeders' },
  { value: 'sprayers', label: 'Sprayers & Spreaders' },
  { value: 'harvesting', label: 'Harvesters & Haymaking' },
  { value: 'trailers', label: 'Trailers, Engines & Pumps' },
  { value: 'feed', label: 'Feed, Mills & Threshers' },
];

const STOCK_STATUSES: MachineryItem['stockStatus'][] = [
  'In Stock - Mmamashia',
  'In Stock - Kang',
  'In Stock - Francistown',
  'In Stock - Palapye',
  'In Stock - Oodi',
  'Arriving Soon',
  'Built to Order',
];

function emptyDraft(): Partial<MachineryItem> {
  return {
    name: '',
    model: '',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Brand New',
    year: new Date().getFullYear(),
    priceBWP: 0,
    isPriceOnRequest: true,
    hpRating: undefined,
    hpRequired: '',
    workingWidth: '',
    capacity: '',
    stockStatus: 'In Stock - Mmamashia',
    location: 'No 4, Lot 28, Mmamashia, Botswana',
    images: [],
    featured: false,
    tagline: '',
    shortDescription: '',
    overview: '',
    keyFeatures: [],
    idealFor: '',
    specs: {
      warranty: '2 Years Nationwide Dealer Warranty',
    },
  };
}

export const MachineryManager: React.FC<MachineryManagerProps> = ({
  token,
  role,
  inventory,
  onInventoryUpdated,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<Partial<MachineryItem>>(emptyDraft());
  const [featuresText, setFeaturesText] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [inventory, searchQuery, categoryFilter]);

  const openCreateModal = () => {
    setIsCreating(true);
    setEditingId(null);
    setDraft(emptyDraft());
    setFeaturesText('');
    setImageUrlInput('');
    setEditorError(null);
  };

  const openEditModal = (item: MachineryItem) => {
    setIsCreating(false);
    setEditingId(item.id);
    setDraft(JSON.parse(JSON.stringify(item)));
    setFeaturesText((item.keyFeatures || []).join('\n'));
    setImageUrlInput('');
    setEditorError(null);
  };

  const closeModal = () => {
    setIsCreating(false);
    setEditingId(null);
    setEditorError(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhoto(true);
    setEditorError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 8 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds the 8MB upload limit.`);
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
          reader.readAsDataURL(file);
        });
        const { publicUrl } = await uploadMachineryImage(token, dataUrl);
        uploadedUrls.push(publicUrl);
      }
      setDraft((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...uploadedUrls],
      }));
      onToast(`Uploaded ${uploadedUrls.length} photo${uploadedUrls.length > 1 ? 's' : ''}.`);
    } catch (error) {
      setEditorError(error instanceof Error ? error.message : 'Failed to upload image.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith('https://') &&
      !trimmed.startsWith('http://') &&
      !trimmed.startsWith('/assets/') &&
      !trimmed.startsWith('/uploads/')
    ) {
      setEditorError('Image URL must start with https://, http://, /uploads/, or /assets/.');
      return;
    }
    setEditorError(null);
    setDraft((prev) => ({
      ...prev,
      images: [...(prev.images || []), trimmed],
    }));
    setImageUrlInput('');
  };

  const setPrimaryImage = (index: number) => {
    setDraft((prev) => {
      const imgs = [...(prev.images || [])];
      if (index <= 0 || index >= imgs.length) return prev;
      const [chosen] = imgs.splice(index, 1);
      imgs.unshift(chosen);
      return { ...prev, images: imgs };
    });
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const imgs = [...(prev.images || [])];
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= imgs.length) return prev;
      const temp = imgs[index];
      imgs[index] = imgs[nextIndex];
      imgs[nextIndex] = temp;
      return { ...prev, images: imgs };
    });
  };

  const removeImage = (index: number) => {
    setDraft((prev) => {
      const imgs = [...(prev.images || [])];
      imgs.splice(index, 1);
      return { ...prev, images: imgs };
    });
  };

  const handleSaveEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorError(null);
    if (!draft.images || draft.images.length === 0) {
      setEditorError('Please upload or add at least one equipment photo before saving.');
      return;
    }

    setSaving(true);
    try {
      const categoryObj = CATEGORIES.find((c) => c.value === draft.category);
      const payload: Partial<MachineryItem> = {
        ...draft,
        categoryLabel: categoryObj?.label || draft.categoryLabel || 'Tractors',
        keyFeatures: featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (isCreating) {
        const { item } = await createMachineryItem(token, payload);
        onInventoryUpdated([item, ...inventory]);
        onToast(`Added ${item.name} to live catalog.`);
      } else if (editingId) {
        const { item } = await updateMachineryItem(token, editingId, payload);
        onInventoryUpdated(inventory.map((existing) => (existing.id === item.id ? item : existing)));
        onToast(`Updated ${item.name} and saved pictures.`);
      }
      closeModal();
    } catch (error) {
      setEditorError(error instanceof Error ? error.message : 'Unable to save machinery.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MachineryItem) => {
    if (role !== 'admin' && role !== 'owner') return;
    setSaving(true);
    try {
      await deleteMachineryItem(token, item.id);
      onInventoryUpdated(inventory.filter((x) => x.id !== item.id));
      onToast(`Removed ${item.name} from catalog.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Failed to delete machinery.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tractors, implements, model..."
              className="w-full bg-[#171a25] border border-[#2c3244] rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#171a25] border border-[#2c3244] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
          >
            <option value="all">All Categories ({inventory.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Tractor / Implement</span>
        </button>
      </div>

      {/* Equipment List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredInventory.map((item) => {
          const cutout = isStudioCutout(item.images[0]);
          return (
            <div
              key={item.id}
              className="bg-[#11141c] border border-[#222736] rounded-xl overflow-hidden flex flex-col"
            >
              <div className={`relative h-44 ${cutout ? 'bg-white' : 'bg-[#0b0d12]'}`}>
                <img
                  src={item.images[0]}
                  alt={item.name}
                  className={cutout ? 'w-full h-full object-contain p-3' : 'w-full h-full object-cover'}
                />
                <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded bg-black/80 text-[11px] font-semibold text-white">
                  {item.images.length} photo{item.images.length === 1 ? '' : 's'}
                </div>
                <div className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-black/80 text-[11px] font-bold text-red-400">
                  {item.condition}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                    <span className="font-mono">{item.model}</span>
                    <span>{item.categoryLabel}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{item.name}</h3>
                  <div className="text-base font-black text-red-400 tabular-nums">
                    {formatMachineryPrice(item)}
                  </div>
                  <div className="text-[11px] text-gray-400">{item.stockStatus}</div>
                </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#1e2331]">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#181d29] hover:bg-[#222838] border border-[#2d3346] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-red-400" />
                  <span>Edit &amp; Pictures</span>
                </button>
                {(role === 'admin' || role === 'owner') && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDelete(item)}
                    title="Delete Listing"
                    className="p-2 rounded-lg bg-[#1d1215] hover:bg-red-950 border border-red-900/50 text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Equipment & Picture Editor Modal */}
      {(isCreating || editingId) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1118] border border-[#252a3a] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#222736] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {isCreating ? 'Add New Machinery / Implement' : `Edit Listing: ${draft.name}`}
                </h3>
                <p className="text-[11px] text-gray-400">
                  Upload yard photos, set the cover picture, and update BWP pricing &amp; availability.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-lg bg-[#181c28] text-gray-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEquipment} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {editorError && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 font-semibold">
                  {editorError}
                </div>
              )}

              {/* Pictures Studio */}
              <div className="bg-[#131722] border border-[#242a3a] rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <ImagePlus className="w-4 h-4 text-red-400" />
                      <span>Equipment Pictures ({(draft.images || []).length})</span>
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      First picture appears on the storefront cards. Upload PNG, JPG, or WEBP up to 8MB.
                    </p>
                  </div>

                  <label className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer inline-flex items-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      disabled={uploadingPhoto}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Add by URL */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste photo URL (https://...)"
                    className="flex-1 bg-[#181c28] border border-[#2e3446] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-2 rounded-lg bg-[#1d2332] hover:bg-[#272f42] border border-[#32394e] text-white font-semibold cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {/* Picture Grid */}
                {(draft.images || []).length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(draft.images || []).map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="bg-[#0b0d12] border border-[#262c3d] rounded-xl overflow-hidden flex flex-col"
                      >
                        <div className={`relative h-28 ${isStudioCutout(imgUrl) ? 'bg-white' : 'bg-[#0b0d12]'}`}>
                          <img
                            src={imgUrl}
                            alt={`Equipment view ${idx + 1}`}
                            className={
                              isStudioCutout(imgUrl)
                                ? 'w-full h-full object-contain p-1.5'
                                : 'w-full h-full object-cover'
                            }
                          />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              Cover
                            </span>
                          )}
                        </div>
                        <div className="p-2 flex items-center justify-between gap-1 bg-[#121620]">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveImage(idx, -1)}
                              title="Move Left"
                              className="p-1 rounded bg-[#1b202e] text-gray-300 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === (draft.images || []).length - 1}
                              onClick={() => moveImage(idx, 1)}
                              title="Move Right"
                              className="p-1 rounded bg-[#1b202e] text-gray-300 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(idx)}
                                className="px-1.5 py-0.5 rounded bg-[#1b202e] hover:bg-[#272e40] text-[10px] text-gray-200 cursor-pointer"
                              >
                                Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              title="Remove Photo"
                              className="p-1 rounded bg-[#281418] text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-gray-400 border border-dashed border-[#2b3144] rounded-xl">
                    No pictures yet. Upload from your device or paste an image URL above.
                  </div>
                )}
              </div>

              {/* Core Equipment Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Equipment Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.name || ''}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="e.g. RY-Pro 185 Heavy Master 4WD Tractor"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Model Code *</label>
                  <input
                    type="text"
                    required
                    value={draft.model || ''}
                    onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                    placeholder="e.g. RY-185-HD"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Category *</label>
                  <select
                    value={draft.category || 'tractors'}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as MachineryCategory })
                    }
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Condition *</label>
                  <select
                    value={draft.condition || 'Brand New'}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        condition: e.target.value as MachineryItem['condition'],
                      })
                    }
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Certified Pre-Owned">Certified Pre-Owned</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Price (BWP Pula) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={draft.priceBWP ?? 0}
                    onChange={(e) => {
                      const nextPrice = Number(e.target.value);
                      setDraft({
                        ...draft,
                        priceBWP: nextPrice,
                        isPriceOnRequest: nextPrice <= 0 ? true : Boolean(draft.isPriceOnRequest),
                      });
                    }}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
                  />
                  <label className="flex items-center gap-2 mt-1.5 cursor-pointer text-[11px] text-gray-300">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.isPriceOnRequest) || (draft.priceBWP ?? 0) <= 0}
                      onChange={(e) =>
                        setDraft({ ...draft, isPriceOnRequest: e.target.checked })
                      }
                      className="accent-red-600"
                    />
                    <span>Show &quot;Price on Request (BWP)&quot; on storefront</span>
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Stock Status *</label>
                  <select
                    value={draft.stockStatus || 'In Stock - Mmamashia'}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        stockStatus: e.target.value as MachineryItem['stockStatus'],
                      })
                    }
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  >
                    {STOCK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Year &amp; HP Rating (for Tractors)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={draft.year ?? 2026}
                      onChange={(e) => setDraft({ ...draft, year: Number(e.target.value) })}
                      placeholder="Year"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
                    />
                    <input
                      type="number"
                      value={draft.hpRating ?? ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hpRating: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder="HP (e.g. 185)"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Yard / Branch Location
                  </label>
                  <input
                    type="text"
                    value={draft.location || ''}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="No 4, Lot 28, Mmamashia, Botswana"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Required Tractor HP (Implements)
                  </label>
                  <input
                    type="text"
                    value={draft.hpRequired || ''}
                    onChange={(e) => setDraft({ ...draft, hpRequired: e.target.value })}
                    placeholder="e.g. 110 - 150 HP"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Working Width</label>
                  <input
                    type="text"
                    value={draft.workingWidth || ''}
                    onChange={(e) => setDraft({ ...draft, workingWidth: e.target.value })}
                    placeholder="e.g. 3.6m"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Capacity</label>
                  <input
                    type="text"
                    value={draft.capacity || ''}
                    onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
                    placeholder="e.g. 8 Tonne / 1,000L"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Descriptions & Features */}
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={draft.tagline || ''}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    placeholder="Short value headline for detail modal"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Short Card Description
                  </label>
                  <textarea
                    rows={2}
                    value={draft.shortDescription || ''}
                    onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-300 mb-1">
                      Key Features (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={featuresText}
                      onChange={(e) => setFeaturesText(e.target.value)}
                      placeholder="6.7L Turbocharged 6-Cylinder Diesel&#10;18F x 6R PowerShift Transmission"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-red-500 resize-none"
                    />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block font-semibold text-gray-300 mb-1">Ideal For</label>
                      <input
                        type="text"
                        value={draft.idealFor || ''}
                        onChange={(e) => setDraft({ ...draft, idealFor: e.target.value })}
                        className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-300 mb-1">Warranty</label>
                      <input
                        type="text"
                        value={draft.specs?.warranty || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            specs: { ...(draft.specs || {}), warranty: e.target.value },
                          })
                        }
                        className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <label className="flex items-center gap-2 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.featured)}
                        onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                        className="accent-red-600"
                      />
                      <span className="font-semibold text-gray-200">
                        Feature at top of storefront inventory
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#222736]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl bg-[#181c28] hover:bg-[#222838] text-gray-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Equipment & Pictures'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
