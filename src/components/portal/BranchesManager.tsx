import React, { useState } from 'react';
import { MapPin, Save } from 'lucide-react';
import type { BranchLocation } from '../../types';
import { updateBranchItem } from '../../services/api';

interface BranchesManagerProps {
  token: string;
  branches: BranchLocation[];
  onBranchesUpdated: (nextBranches: BranchLocation[]) => void;
  onToast: (msg: string) => void;
}

export const BranchesManager: React.FC<BranchesManagerProps> = ({
  token,
  branches,
  onBranchesUpdated,
  onToast,
}) => {
  const [drafts, setDrafts] = useState<BranchLocation[]>(() =>
    JSON.parse(JSON.stringify(branches))
  );
  const [savingIndex, setSavingIndex] = useState<number | null>(null);

  const updateField = (index: number, field: keyof BranchLocation, value: string | boolean) => {
    setDrafts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (index: number) => {
    setSavingIndex(index);
    try {
      const { branch } = await updateBranchItem(token, index, drafts[index]);
      const updated = branches.map((b, i) => (i === index ? branch : b));
      onBranchesUpdated(updated);
      onToast(`Updated ${branch.name} details on live storefront.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Unable to save branch.');
    } finally {
      setSavingIndex(null);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-5">
      {drafts.map((branch, idx) => (
        <div
          key={idx}
          className="bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-[#222736] pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-bold text-white">{branch.name}</h3>
            </div>
            {branch.isHQ && (
              <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                Main Warehouse
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-semibold text-gray-400 mb-1">Address</label>
              <input
                type="text"
                value={branch.address}
                onChange={(e) => updateField(idx, 'address', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2d3345] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-400 mb-1">Office Phone</label>
                <input
                  type="text"
                  value={branch.phone}
                  onChange={(e) => updateField(idx, 'phone', e.target.value)}
                  placeholder="Add number manually (e.g. +267 ...)"
                  className="w-full bg-[#171a25] border border-[#2d3345] rounded-lg px-3 py-2 text-white tabular-nums placeholder-gray-500 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-400 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={branch.whatsapp}
                  onChange={(e) => updateField(idx, 'whatsapp', e.target.value)}
                  placeholder="Add WhatsApp manually (e.g. +267 ...)"
                  className="w-full bg-[#171a25] border border-[#2d3345] rounded-lg px-3 py-2 text-white tabular-nums placeholder-gray-500 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-400 mb-1">Operating Hours</label>
              <input
                type="text"
                value={branch.hours}
                onChange={(e) => updateField(idx, 'hours', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2d3345] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-400 mb-1">
                Depot Capabilities
              </label>
              <textarea
                rows={2}
                value={branch.facilities}
                onChange={(e) => updateField(idx, 'facilities', e.target.value)}
                className="w-full bg-[#171a25] border border-[#2d3345] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500 resize-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={savingIndex === idx}
            onClick={() => handleSave(idx)}
            className="w-full py-2.5 rounded-lg bg-[#1b202e] hover:bg-red-600 border border-[#2e3446] text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingIndex === idx ? 'Saving Branch...' : 'Save Branch Info'}</span>
          </button>
        </div>
      ))}
    </div>
  );
};
