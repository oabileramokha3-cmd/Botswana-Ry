import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MessageCircle,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCircle2,
} from 'lucide-react';
import type { BranchLocation, PortalUserPublic } from '../../types';
import {
  changeOwnPassword,
  updateOwnProfile,
  uploadMachineryImage,
} from '../../services/api';

interface MyProfileManagerProps {
  token: string;
  currentUser: PortalUserPublic;
  branches: BranchLocation[];
  onProfileUpdated: (nextUser: PortalUserPublic) => void;
  onSalesTeamChanged?: () => void;
  onToast: (msg: string) => void;
}

const DEFAULT_BRANCH_OPTIONS = [
  'Mmamashia Main Warehouse & Head Office',
  'Kang, Botswana',
  'Francistown, Botswana',
  'Palapye, Botswana',
  'Oodi, Botswana',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const MyProfileManager: React.FC<MyProfileManagerProps> = ({
  token,
  currentUser,
  branches,
  onProfileUpdated,
  onSalesTeamChanged,
  onToast,
}) => {
  const branchOptions = useMemo(() => {
    const names = branches.map((b) => b.name).filter(Boolean);
    return names.length > 0 ? names : DEFAULT_BRANCH_OPTIONS;
  }, [branches]);

  // Profile fields
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [title, setTitle] = useState(currentUser.title || 'Sales Consultant');
  const [branch, setBranch] = useState(currentUser.branch || branchOptions[0]);
  const [whatsapp, setWhatsapp] = useState(currentUser.whatsapp || '');
  const [whatsappLink, setWhatsappLink] = useState(currentUser.whatsappLink || '');
  const [photoUrl, setPhotoUrl] = useState(currentUser.photoUrl || '');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Password customization fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(currentUser.displayName);
    setTitle(currentUser.title || 'Sales Consultant');
    setBranch(currentUser.branch || branchOptions[0]);
    setWhatsapp(currentUser.whatsapp || '');
    setWhatsappLink(currentUser.whatsappLink || '');
    setPhotoUrl(currentUser.photoUrl || '');
  }, [currentUser, branchOptions]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileError(null);
    setProfileSuccess(null);

    if (file.size > 8 * 1024 * 1024) {
      setProfileError('Profile picture exceeds the 8MB upload limit.');
      e.target.value = '';
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await uploadMachineryImage(token, dataUrl);
      setPhotoUrl(publicUrl);

      // Persist immediately so staff member sees their avatar saved right away
      const { user } = await updateOwnProfile(token, { photoUrl: publicUrl });
      onProfileUpdated(user);
      onSalesTeamChanged?.();
      setProfileSuccess('Profile picture uploaded and published to your profile.');
      onToast('Your profile picture has been updated.');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Unable to upload profile picture.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    setProfileError(null);
    setProfileSuccess(null);
    setSavingProfile(true);
    try {
      const { user } = await updateOwnProfile(token, { photoUrl: '' });
      setPhotoUrl('');
      onProfileUpdated(user);
      onSalesTeamChanged?.();
      setProfileSuccess('Profile picture removed.');
      onToast('Profile picture removed.');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Unable to remove profile picture.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setSavingProfile(true);
    try {
      const resolvedWhatsappLink =
        whatsapp.trim() !== (currentUser.whatsapp || '') &&
        whatsappLink.trim() === (currentUser.whatsappLink || '')
          ? ''
          : whatsappLink.trim();
      const { user } = await updateOwnProfile(token, {
        displayName: displayName.trim(),
        title: title.trim() || 'Sales Consultant',
        branch,
        whatsapp: whatsapp.trim(),
        whatsappLink: resolvedWhatsappLink,
        photoUrl: photoUrl.trim(),
      });
      onProfileUpdated(user);
      onSalesTeamChanged?.();
      setProfileSuccess('Profile details saved and updated on the public website.');
      onToast('Your profile details have been saved.');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeOwnPassword(token, {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Your custom portal password has been saved.');
      onToast('Your portal password has been updated.');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Profile Photo & Public Sales Card Details */}
      <div className="lg:col-span-7 bg-[#11141c] border border-[#222736] rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222736] pb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserCircle2 className="w-4 h-4 text-red-400" />
              <span>My Sales Profile &amp; Picture</span>
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Upload your profile photo and keep your WhatsApp contact and branch details up to date.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-[#181c28] border border-[#2b3145] text-[11px] font-mono text-gray-300">
            @{currentUser.username}
          </span>
        </div>

        {profileError && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            {profileError}
          </div>
        )}
        {profileSuccess && (
          <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/70 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {/* Avatar Uploader Card */}
        <div className="bg-[#151822] border border-[#252b3b] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={displayName || currentUser.displayName}
                className="w-20 h-20 rounded-2xl object-cover object-top border-2 border-red-500/40 bg-[#0d1017] shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-xl font-black text-red-300 shrink-0">
                {getInitials(displayName || currentUser.displayName)}
              </div>
            )}
            <div className="space-y-1">
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-red-400" />
                <span>Profile Picture</span>
              </div>
              <p className="text-[11px] text-gray-400 max-w-xs">
                {currentUser.showOnWebsite
                  ? 'Displayed publicly on the RY AGRI Sales Team section so customers recognize you.'
                  : 'Used in the internal RY AGRI Portal directory.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingPhoto ? 'Uploading...' : photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploadingPhoto || savingProfile}
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photoUrl && (
              <button
                type="button"
                disabled={uploadingPhoto || savingProfile}
                onClick={handleRemovePhoto}
                className="px-3 py-2 rounded-lg bg-[#231418] hover:bg-red-950 border border-red-900/60 text-red-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Display Name *</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Job Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sales Consultant"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-300 mb-1">Assigned Warehouse / Yard</label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
            >
              {branchOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-300 mb-1 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp Number</span>
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+267 7X XXX XXX"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Custom WhatsApp Link (Optional)
              </label>
              <input
                type="url"
                value={whatsappLink}
                onChange={(e) => setWhatsappLink(e.target.value)}
                placeholder="https://wa.me/267..."
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile || uploadingPhoto}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Saving...' : 'Save My Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Customize My Password */}
      <div className="lg:col-span-5 bg-[#11141c] border border-[#222736] rounded-2xl p-6 space-y-5">
        <div className="border-b border-[#222736] pb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-red-400" />
            <span>Customize My Password</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Replace your initial password with your own personal password. Minimum 8 characters with letters and a number or symbol.
          </p>
        </div>

        {passwordError && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/70 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-300 mb-1">Current Password *</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Toggle Current Password Visibility"
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-300 mb-1">New Custom Password *</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars (letters + number/symbol)"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Toggle New Password Visibility"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-300 mb-1">Confirm New Password *</label>
            <input
              type={showNewPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <KeyRound className="w-4 h-4" />
            <span>{savingPassword ? 'Updating Password...' : 'Save Custom Password'}</span>
          </button>
        </form>

        <div className="p-3.5 rounded-xl bg-[#151822] border border-[#252b3b] text-[11px] text-gray-300 flex items-start gap-2.5 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>
            Forgot your password later? Ask your Dealership Admin to reset it in{' '}
            <strong className="text-white">Sales Team &amp; Staff</strong>, then customize it again here after signing in.
          </span>
        </div>
      </div>
    </div>
  );
};
