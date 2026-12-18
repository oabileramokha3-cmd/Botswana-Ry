import React, { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  MessageCircle,
  Pencil,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import type { BranchLocation, PortalRole, PortalUserPublic } from '../../types';
import {
  createStaffAccount,
  deleteStaffAccount,
  updateStaffAccount,
  uploadMachineryImage,
} from '../../services/api';
import { computeUserActivityStatus } from '../../utils/activity';

interface StaffManagerProps {
  token: string;
  currentUserId: string;
  branches: BranchLocation[];
  users: PortalUserPublic[];
  onUsersUpdated: (nextUsers: PortalUserPublic[]) => void;
  onRefreshStaff?: () => void;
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

function generateStrongPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  let result = '';
  for (let i = 0; i < bytes.length; i += 1) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

export const StaffManager: React.FC<StaffManagerProps> = ({
  token,
  currentUserId,
  branches,
  users,
  onUsersUpdated,
  onRefreshStaff,
  onSalesTeamChanged,
  onToast,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  React.useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const branchOptions = useMemo(() => {
    const names = branches.map((b) => b.name).filter(Boolean);
    return names.length > 0 ? names : DEFAULT_BRANCH_OPTIONS;
  }, [branches]);

  // Create form state
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [title, setTitle] = useState('Sales Consultant');
  const [role, setRole] = useState<PortalRole>('staff');
  const [branch, setBranch] = useState(branchOptions[0]);
  const [whatsapp, setWhatsapp] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [showOnWebsite, setShowOnWebsite] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [uploadingCreatePhoto, setUploadingCreatePhoto] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Password reset modal state
  const [resetTarget, setResetTarget] = useState<PortalUserPublic | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Edit profile modal state
  const [editTarget, setEditTarget] = useState<PortalUserPublic | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editBranch, setEditBranch] = useState(branchOptions[0]);
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editWhatsappLink, setEditWhatsappLink] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [editShowOnWebsite, setEditShowOnWebsite] = useState(false);
  const [uploadingEditPhoto, setUploadingEditPhoto] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const uploadStaffPhoto = async (
    file: File,
    onDone: (url: string) => void,
    setBusy: (b: boolean) => void,
    onFail: (msg: string) => void
  ) => {
    if (file.size > 8 * 1024 * 1024) {
      onFail('Photo exceeds the 8MB upload limit.');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await uploadMachineryImage(token, dataUrl);
      onDone(publicUrl);
      onToast('Uploaded sales representative photo.');
    } catch (err) {
      onFail(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCreating(true);
    try {
      const { user } = await createStaffAccount(token, {
        username,
        displayName,
        password,
        role,
        branch,
        title: title.trim() || 'Sales Consultant',
        photoUrl: photoUrl.trim() || undefined,
        whatsapp: whatsapp.trim() || undefined,
        whatsappLink: whatsappLink.trim() || undefined,
        showOnWebsite,
      });
      onUsersUpdated([...users, user]);
      onSalesTeamChanged?.();
      setUsername('');
      setDisplayName('');
      setTitle('Sales Consultant');
      setWhatsapp('');
      setWhatsappLink('');
      setPhotoUrl('');
      setShowOnWebsite(true);
      setPassword('');
      const label = user.role === 'owner' ? 'admin' : user.role;
      onToast(`Created ${label} account for ${user.displayName} (@${user.username}).`);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setCreating(false);
    }
  };

  const openEditProfile = (target: PortalUserPublic) => {
    setEditError(null);
    setEditTarget(target);
    setEditDisplayName(target.displayName);
    setEditTitle(target.title || 'Sales Consultant');
    setEditBranch(target.branch || branchOptions[0]);
    setEditWhatsapp(target.whatsapp || '');
    setEditWhatsappLink(target.whatsappLink || '');
    setEditPhotoUrl(target.photoUrl || '');
    setEditShowOnWebsite(Boolean(target.showOnWebsite));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError(null);
    setUpdatingId(editTarget.id);
    try {
      const { user } = await updateStaffAccount(token, editTarget.id, {
        displayName: editDisplayName.trim(),
        title: editTitle.trim() || 'Sales Consultant',
        branch: editBranch,
        whatsapp: editWhatsapp.trim(),
        whatsappLink: editWhatsappLink.trim(),
        photoUrl: editPhotoUrl.trim(),
        showOnWebsite: editShowOnWebsite,
      });
      onUsersUpdated(users.map((u) => (u.id === user.id ? user : u)));
      onSalesTeamChanged?.();
      setEditTarget(null);
      onToast(`Updated sales profile for ${user.displayName}.`);
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Unable to update staff profile.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (target: PortalUserPublic) => {
    setUpdatingId(target.id);
    try {
      const { user } = await updateStaffAccount(token, target.id, {
        active: !target.active,
      });
      onUsersUpdated(users.map((u) => (u.id === user.id ? user : u)));
      onSalesTeamChanged?.();
      onToast(`${user.displayName} is now ${user.active ? 'active' : 'suspended'}.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Failed to update account status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRoleChange = async (target: PortalUserPublic, nextRole: PortalRole) => {
    setUpdatingId(target.id);
    try {
      const { user } = await updateStaffAccount(token, target.id, { role: nextRole });
      onUsersUpdated(users.map((u) => (u.id === user.id ? user : u)));
      const label = user.role === 'owner' ? 'admin' : user.role;
      onToast(`Updated role for ${user.displayName} to ${label}.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Failed to update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setUpdatingId(resetTarget.id);
    try {
      const { user } = await updateStaffAccount(token, resetTarget.id, {
        newPassword: resetPasswordValue,
      });
      onUsersUpdated(users.map((u) => (u.id === user.id ? user : u)));
      onToast(`Password updated for @${user.username}.`);
      setResetTarget(null);
      setResetPasswordValue('');
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Failed to reset password.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (target: PortalUserPublic) => {
    setUpdatingId(target.id);
    try {
      await deleteStaffAccount(token, target.id);
      onUsersUpdated(users.filter((u) => u.id !== target.id));
      onSalesTeamChanged?.();
      onToast(`Removed account @${target.username}.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Unable to delete account.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Create Sales Team / Staff Form */}
      <div className="lg:col-span-5 bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-4">
        <div className="border-b border-[#222736] pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-red-400" />
            <span>Create Sales Team / Staff Account</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Set passwords manually, upload each salesperson&apos;s photo and WhatsApp link, and publish them on the public website so customers can send enquiries directly to them.
          </p>
        </div>

        {formError && (
          <div className="p-3 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleCreateStaff} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Thabo Moeng"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Job Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sales Consultant"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-300 mb-1">Login Username *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. thabo.sales"
              className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Access Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as PortalRole)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
              >
                <option value="staff">Staff (Sales / Parts)</option>
                <option value="admin">Admin (Full Access)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Assigned Warehouse</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
              >
                {branchOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Photo upload */}
          <div className="bg-[#151822] border border-[#252b3b] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-gray-300">Salesperson Photo</span>
              <label className="px-3 py-1.5 rounded-lg bg-[#1d2332] hover:bg-[#272f42] border border-[#32394e] text-white font-semibold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-red-400" />
                <span>{uploadingCreatePhoto ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploadingCreatePhoto}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      uploadStaffPhoto(
                        file,
                        (url) => setPhotoUrl(url),
                        setUploadingCreatePhoto,
                        (msg) => setFormError(msg)
                      );
                    }
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>
            {photoUrl && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="w-12 h-12 rounded-lg object-cover border border-[#2f3548]"
                />
                <button
                  type="button"
                  onClick={() => setPhotoUrl('')}
                  className="text-[11px] text-red-400 hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">WhatsApp Number</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="e.g. +267 74 448 655"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                WhatsApp Link (Optional)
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

          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#151822] border border-[#252b3b] cursor-pointer">
            <input
              type="checkbox"
              checked={showOnWebsite}
              onChange={(e) => setShowOnWebsite(e.target.checked)}
              className="accent-red-600"
            />
            <span className="text-gray-200 font-semibold">
              Display on public website &amp; allow direct customer quote requests
            </span>
          </label>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-300">Password (Manual Entry) *</label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateStrongPassword());
                  setShowPassword(true);
                }}
                className="text-[11px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Generate</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Type password manually (min 8 chars)"
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Toggle Password Visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating || uploadingCreatePhoto}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{creating ? 'Creating Account...' : 'Create Sales / Staff Account'}</span>
          </button>
        </form>
      </div>

      {/* Staff Directory */}
      <div className="lg:col-span-7 bg-[#11141c] border border-[#222736] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#222736] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-400" />
              <span>Sales Team, Staff &amp; Activity Monitor ({users.length})</span>
            </h3>
            <p className="text-[11px] text-gray-400">
              See who is currently active, how long they have been active or inactive, and manage photos or passwords.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800/70 text-emerald-300 font-bold tabular-nums">
              {users.filter((u) => computeUserActivityStatus(u, nowMs).state === 'active').length} Online Now
            </span>
            {onRefreshStaff && (
              <button
                type="button"
                onClick={onRefreshStaff}
                className="px-2.5 py-1 rounded-md bg-[#181d29] hover:bg-[#222838] border border-[#2d3345] text-gray-200 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-red-400" />
                <span>Check Live</span>
              </button>
            )}
          </div>
        </div>

        {users.some((u) => u.passwordSet === false) && (
          <div className="px-5 py-3 bg-amber-950/35 border-b border-amber-800/40 flex items-center justify-between gap-3 text-xs text-amber-200">
            <span>
              <strong>
                {users.filter((u) => u.passwordSet === false).length} sales team account
                {users.filter((u) => u.passwordSet === false).length === 1 ? '' : 's'}
              </strong>{' '}
              need a manual password set before signing in. Click <strong>Set Password</strong> next to each salesperson.
            </span>
          </div>
        )}

        {users.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            No database-stored staff or sales team accounts yet. Create your first account on the left.
          </div>
        ) : (
          <div className="divide-y divide-[#1d2230]">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const busy = updatingId === u.id;
              const activity = computeUserActivityStatus(u, nowMs);
              return (
                <div
                  key={u.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-3">
                    {u.photoUrl ? (
                      <img
                        src={u.photoUrl}
                        alt={u.displayName}
                        className="w-11 h-11 rounded-xl object-cover border border-[#2c3347] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#181c28] border border-[#2c3347] flex items-center justify-center font-bold text-gray-400 shrink-0">
                        {u.displayName.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{u.displayName}</span>
                        <span className="font-mono text-gray-400">@{u.username}</span>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-800/80 text-red-300 text-[10px] font-bold">
                            You
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                            u.active
                              ? 'bg-emerald-950/70 border-emerald-800/80 text-emerald-300'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                          }`}
                        >
                          {u.active ? 'Account Enabled' : 'Suspended'}
                        </span>
                        {u.showOnWebsite && (
                          <span className="px-2 py-0.5 rounded border bg-sky-950/70 border-sky-800/80 text-sky-300 text-[10px] font-bold flex items-center gap-1">
                            <Globe className="w-2.5 h-2.5" />
                            <span>On Website</span>
                          </span>
                        )}
                        {u.passwordSet === false && (
                          <span className="px-2 py-0.5 rounded border bg-amber-950/80 border-amber-700/80 text-amber-300 text-[10px] font-bold">
                            Password Not Set
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        {activity.state === 'active' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-700/70 text-emerald-300 text-[10px] font-bold tabular-nums">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Active Now &middot; {activity.durationLabel}</span>
                          </span>
                        ) : activity.state === 'inactive' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-800/60 text-amber-300 text-[10px] font-semibold tabular-nums">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <span>{activity.label} &middot; {activity.durationLabel}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700 text-zinc-400 text-[10px] font-semibold">
                            <span>Never signed in yet</span>
                          </span>
                        )}

                        {activity.state === 'inactive' && activity.lastSeenIso && (
                          <span className="text-[10px] text-gray-500 tabular-nums">
                            Last seen: {new Date(activity.lastSeenIso).toLocaleString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-400">
                        <span>{u.title || 'Sales Consultant'}</span> &middot;{' '}
                        <span className="text-gray-200">{u.branch}</span>
                        {u.whatsapp && (
                          <span className="text-emerald-400 ml-2 tabular-nums">
                            WA: {u.whatsapp}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      disabled={busy}
                      value={u.role === 'owner' ? 'admin' : u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value as PortalRole)}
                      aria-label={`Role for ${u.username}`}
                      className="bg-[#171a25] border border-[#2d3345] rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEditProfile(u)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#181d29] hover:bg-[#222838] border border-[#2d3345] text-gray-200 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-red-400" />
                      <span>Profile &amp; Photo</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setResetTarget(u);
                        setResetPasswordValue('');
                        setShowResetPassword(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1 cursor-pointer ${
                        u.passwordSet === false
                          ? 'bg-amber-950/70 hover:bg-amber-900/70 border-amber-700 text-amber-200'
                          : 'bg-[#181d29] hover:bg-[#222838] border-[#2d3345] text-gray-200'
                      }`}
                    >
                      <KeyRound className={`w-3.5 h-3.5 ${u.passwordSet === false ? 'text-amber-300' : 'text-red-400'}`} />
                      <span>{u.passwordSet === false ? 'Set Password' : 'Password'}</span>
                    </button>

                    {!isSelf && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleActive(u)}
                          title={u.active ? 'Suspend Account' : 'Reactivate Account'}
                          className="p-1.5 rounded-lg bg-[#181d29] hover:bg-[#222838] border border-[#2d3345] text-gray-300 cursor-pointer"
                        >
                          {u.active ? (
                            <UserX className="w-4 h-4 text-amber-400" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-emerald-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteUser(u)}
                          title="Delete Account"
                          className="p-1.5 rounded-lg bg-[#241317] hover:bg-red-950 border border-red-900/60 text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Sales Team Profile Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1118] border border-[#252a3a] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Edit Sales Profile &amp; Photo</h4>
                <p className="text-xs text-gray-400">
                  {editTarget.displayName} (@{editTarget.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1.5 rounded-lg bg-[#181c28] text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">Assigned Warehouse</label>
                <select
                  value={editBranch}
                  onChange={(e) => setEditBranch(e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
                >
                  {branchOptions.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-[#151822] border border-[#252b3b] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-300">Profile Photo</span>
                  <label className="px-3 py-1.5 rounded-lg bg-[#1d2332] hover:bg-[#272f42] border border-[#32394e] text-white font-semibold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-red-400" />
                    <span>{uploadingEditPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingEditPhoto}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          uploadStaffPhoto(
                            file,
                            (url) => setEditPhotoUrl(url),
                            setUploadingEditPhoto,
                            (msg) => setEditError(msg)
                          );
                        }
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                {editPhotoUrl && (
                  <div className="flex items-center gap-3">
                    <img
                      src={editPhotoUrl}
                      alt="Profile preview"
                      className="w-14 h-14 rounded-xl object-cover border border-[#2f3548]"
                    />
                    <button
                      type="button"
                      onClick={() => setEditPhotoUrl('')}
                      className="text-[11px] text-red-400 hover:underline cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-300 mb-1 flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>WhatsApp Number</span>
                  </label>
                  <input
                    type="tel"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    placeholder="+267 74 448 655"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white tabular-nums focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Custom WhatsApp Link
                  </label>
                  <input
                    type="url"
                    value={editWhatsappLink}
                    onChange={(e) => setEditWhatsappLink(e.target.value)}
                    placeholder="https://wa.me/267..."
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#151822] border border-[#252b3b] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editShowOnWebsite}
                  onChange={(e) => setEditShowOnWebsite(e.target.checked)}
                  className="accent-red-600"
                />
                <span className="text-gray-200 font-semibold">
                  Display on public website &amp; accept direct quote enquiries
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 rounded-lg bg-[#181c28] text-gray-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === editTarget.id || uploadingEditPhoto}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Staff Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1118] border border-[#252a3a] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Reset Account Password</h4>
                <p className="text-xs text-gray-400">
                  Setting a new password for {resetTarget.displayName} (@{resetTarget.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1.5 rounded-lg bg-[#181c28] text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-gray-300">New Password (Manual Entry) *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetPasswordValue(generateStrongPassword());
                      setShowResetPassword(true);
                    }}
                    className="text-[11px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={resetPasswordValue}
                    onChange={(e) => setResetPasswordValue(e.target.value)}
                    placeholder="Min 8 chars (letters + number/symbol)"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showResetPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 rounded-lg bg-[#181c28] text-gray-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === resetTarget.id}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
