import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import type { PortalRole, PortalUserPublic } from '../../types';
import {
  createStaffAccount,
  deleteStaffAccount,
  updateStaffAccount,
} from '../../services/api';

interface StaffManagerProps {
  token: string;
  currentUserId: string;
  users: PortalUserPublic[];
  onUsersUpdated: (nextUsers: PortalUserPublic[]) => void;
  onToast: (msg: string) => void;
}

const BRANCH_OPTIONS = [
  'Mmamashia HQ',
  'Pandamatenga Depot',
  'Francistown Branch',
  'Ghanzi Service Point',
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
  users,
  onUsersUpdated,
  onToast,
}) => {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<PortalRole>('staff');
  const [branch, setBranch] = useState(BRANCH_OPTIONS[0]);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<PortalUserPublic | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
      });
      onUsersUpdated([...users, user]);
      setUsername('');
      setDisplayName('');
      setPassword('');
      const label = user.role === 'owner' ? 'admin' : user.role;
      onToast(`Created ${label} account for ${user.displayName} (@${user.username}).`);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (target: PortalUserPublic) => {
    setUpdatingId(target.id);
    try {
      const { user } = await updateStaffAccount(token, target.id, {
        active: !target.active,
      });
      onUsersUpdated(users.map((u) => (u.id === user.id ? user : u)));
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
      onToast(`Removed account @${target.username}.`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Unable to delete account.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Create Staff Form */}
      <div className="lg:col-span-5 bg-[#11141c] border border-[#222736] rounded-xl p-5 space-y-4">
        <div className="border-b border-[#222736] pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-red-400" />
            <span>Create Staff or Co-Admin Account</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Staff can manage customer requests, update tractor photos, and edit machinery inventory. Only admins can manage staff passwords and depots.
          </p>
        </div>

        {formError && (
          <div className="p-3 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleCreateStaff} className="space-y-3.5 text-xs">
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
              <label className="block font-semibold text-gray-300 mb-1">Assigned Depot</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-300">Initial Password *</label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateStrongPassword());
                  setShowPassword(true);
                }}
                className="text-[11px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Generate Strong</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars (letters + number/symbol)"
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
            disabled={creating}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{creating ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>
      </div>

      {/* Staff Directory */}
      <div className="lg:col-span-7 bg-[#11141c] border border-[#222736] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#222736] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-400" />
              <span>Dealership Staff &amp; Admin Accounts ({users.length})</span>
            </h3>
            <p className="text-[11px] text-gray-400">
              All passwords are stored securely hashed and cannot be viewed in plain text. Reset any staff password anytime.
            </p>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            No database-stored staff accounts yet. Create your first staff login on the left.
          </div>
        ) : (
          <div className="divide-y divide-[#1d2230]">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const busy = updatingId === u.id;
              return (
                <div
                  key={u.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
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
                        {u.active ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      Branch: <span className="text-gray-200">{u.branch}</span> &middot; Created by{' '}
                      {u.createdBy}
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
                      onClick={() => {
                        setResetTarget(u);
                        setResetPasswordValue('');
                        setShowResetPassword(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#181d29] hover:bg-[#222838] border border-[#2d3345] text-gray-200 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-red-400" />
                      <span>Reset Password</span>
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
                  <label className="font-semibold text-gray-300">New Password *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetPasswordValue(generateStrongPassword());
                      setShowResetPassword(true);
                    }}
                    className="text-[11px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate Strong</span>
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
