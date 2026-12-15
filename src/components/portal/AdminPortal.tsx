import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Menu,
  RefreshCw,
  ShieldCheck,
  Tractor,
  Users,
  X,
} from 'lucide-react';
import type {
  BranchLocation,
  CustomerInquiryRecord,
  MachineryItem,
  PortalUserPublic,
  ServiceRequestRecord,
} from '../../types';
import { RY_AGRI_CONTACT } from '../../utils/contact';
import {
  bootstrapOwnerAccount,
  changeOwnPassword,
  fetchAuthStatus,
  fetchPortalRequests,
  fetchStaffAccounts,
  loginPortal,
  type PortalSession,
} from '../../services/api';
import { RequestsManager } from './RequestsManager';
import { MachineryManager } from './MachineryManager';
import { StaffManager } from './StaffManager';
import { BranchesManager } from './BranchesManager';

interface AdminPortalProps {
  session: PortalSession | null;
  onSessionChange: (nextSession: PortalSession | null) => void;
  inventory: MachineryItem[];
  onInventoryUpdated: (nextInventory: MachineryItem[]) => void;
  branches: BranchLocation[];
  onBranchesUpdated: (nextBranches: BranchLocation[]) => void;
  onBackToStorefront: () => void;
  onToast: (msg: string) => void;
}

type PortalTab = 'requests' | 'machinery' | 'branches' | 'staff';

export const AdminPortal: React.FC<AdminPortalProps> = ({
  session,
  onSessionChange,
  inventory,
  onInventoryUpdated,
  branches,
  onBranchesUpdated,
  onBackToStorefront,
  onToast,
}) => {
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);

  // Auth form states
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('RY AGRI Owner');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<PortalTab>('requests');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [inquiries, setInquiries] = useState<CustomerInquiryRecord[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequestRecord[]>([]);
  const [staffUsers, setStaffUsers] = useState<PortalUserPublic[]>([]);

  // Own password modal
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passChangeError, setPassChangeError] = useState<string | null>(null);
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAuthStatus()
      .then((status) => {
        if (!active) return;
        setNeedsBootstrap(status.needsBootstrap);
        setAuthError(null);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error instanceof Error ? error.message : 'Unable to reach portal API.';
        setAuthError(`Portal backend unavailable (${msg}). Redeploy with API routes enabled.`);
      })
      .finally(() => {
        if (active) setAuthStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session]);

  const loadPortalData = async (activeSession: PortalSession) => {
    setLoadingData(true);
    try {
      const reqData = await fetchPortalRequests(activeSession.token);
      setInquiries(reqData.inquiries);
      setServiceRequests(reqData.serviceRequests);

      if (activeSession.user.role === 'owner') {
        const staffData = await fetchStaffAccounts(activeSession.token);
        setStaffUsers(staffData.users);
      } else {
        setStaffUsers([]);
        if (activeTab === 'staff' || activeTab === 'branches') {
          setActiveTab('requests');
        }
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to load portal records.';
      onToast(msg);
      if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('authentication')) {
        onSessionChange(null);
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadPortalData(session);
    }
  }, [session?.token]);

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const nextSession = await bootstrapOwnerAccount({
        username,
        displayName,
        password,
      });
      setNeedsBootstrap(false);
      setPassword('');
      setConfirmPassword('');
      onSessionChange(nextSession);
      onToast(`Owner portal activated for ${nextSession.user.displayName}.`);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const nextSession = await loginPortal({ username, password });
      setPassword('');
      onSessionChange(nextSession);
      onToast(`Signed in as ${nextSession.user.displayName} (${nextSession.user.role}).`);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = () => {
    onSessionChange(null);
    setInquiries([]);
    setServiceRequests([]);
    setStaffUsers([]);
    setActiveTab('requests');
    onToast('Signed out of RY AGRI Portal.');
  };

  const handleOwnPasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setPassChangeError(null);
    setChangingPass(true);
    try {
      await changeOwnPassword(session.token, {
        currentPassword: currentPass,
        newPassword: newPass,
      });
      setPasswordModalOpen(false);
      setCurrentPass('');
      setNewPass('');
      onToast('Your portal password has been updated.');
    } catch (error) {
      setPassChangeError(error instanceof Error ? error.message : 'Unable to update password.');
    } finally {
      setChangingPass(false);
    }
  };

  const unreadRequestsCount =
    inquiries.filter((i) => i.status === 'New').length +
    serviceRequests.filter((s) => s.status === 'New').length;

  // --- Unauthenticated Screen (Owner Setup or Login) ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#08090c] text-white flex flex-col justify-between p-4 sm:p-6">
        <div className="max-w-md w-full mx-auto my-auto space-y-6">
          <div className="text-center space-y-3">
            <div className="inline-flex h-14 px-2.5 py-1.5 rounded-full bg-white items-center justify-center border border-red-500/40 shadow-xl">
              <img
                src={RY_AGRI_CONTACT.logoUrl}
                alt="RY AGRI Botswana"
                className="h-full w-auto object-contain rounded-full"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-red-400 block">
                RY AGRI Botswana &middot; Management Console
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading tracking-wide mt-1">
                {needsBootstrap ? 'OWNER PORTAL INITIAL SETUP' : 'OWNER & STAFF PORTAL'}
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                {needsBootstrap
                  ? 'Create the primary Owner username and password to secure machinery edits, customer records, and staff accounts.'
                  : 'Sign in with your dealership username and password to manage tractors, photos, customer quotes, and staff.'}
              </p>
            </div>
          </div>

          <div className="bg-[#11141c] border border-[#242938] rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5">
            {authStatusLoading ? (
              <div className="py-10 text-center text-xs text-gray-400">
                Checking dealership portal status...
              </div>
            ) : needsBootstrap ? (
              <form onSubmit={handleBootstrapSubmit} className="space-y-4 text-xs">
                {authError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 font-semibold">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Owner Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. R. Molefe (Managing Director)"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Owner Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. ryagri.owner"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Owner Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars with letters + number/symbol"
                      className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">
                    Confirm Owner Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter owner password"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{authSubmitting ? 'Creating Owner Account...' : 'Activate Owner Portal'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                {authError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 font-semibold">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-300 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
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
                  disabled={authSubmitting}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{authSubmitting ? 'Signing In...' : 'Sign In to Portal'}</span>
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-[#222736] flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-red-400" />
                <span>Back to Public Website</span>
              </button>
              <span className="text-[11px] text-gray-500">Mmamashia HQ</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: PortalTab;
    label: string;
    icon: React.ReactNode;
    ownerOnly?: boolean;
    badge?: number;
  }[] = [
    {
      id: 'requests',
      label: 'Customer Requests',
      icon: <FileText className="w-4 h-4" />,
      badge: unreadRequestsCount > 0 ? unreadRequestsCount : undefined,
    },
    {
      id: 'machinery',
      label: 'Machinery & Pictures',
      icon: <Tractor className="w-4 h-4" />,
    },
    {
      id: 'branches',
      label: 'Branches & Depots',
      icon: <MapPin className="w-4 h-4" />,
      ownerOnly: true,
    },
    {
      id: 'staff',
      label: 'Staff & Passwords',
      icon: <Users className="w-4 h-4" />,
      ownerOnly: true,
    },
  ];

  const visibleNavItems = navItems.filter(
    (item) => !item.ownerOnly || session.user.role === 'owner'
  );

  return (
    <div className="min-h-screen bg-[#090b10] text-white flex flex-col lg:flex-row">
      {/* Mobile Portal Header */}
      <div className="lg:hidden bg-[#0e1118] border-b border-[#222736] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 px-1.5 py-0.5 rounded-full bg-white flex items-center">
            <img
              src={RY_AGRI_CONTACT.logoUrl}
              alt="RY AGRI"
              className="h-full w-auto object-contain rounded-full"
            />
          </div>
          <div>
            <div className="text-xs font-black tracking-wide text-white">RY AGRI PORTAL</div>
            <div className="text-[10px] text-red-400 font-bold uppercase">
              {session.user.displayName} ({session.user.role})
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="p-2 rounded-lg bg-[#171b26] border border-[#2a3042] text-gray-200 cursor-pointer"
          aria-label="Toggle Portal Navigation"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileNavOpen ? 'flex' : 'hidden'
        } lg:flex flex-col justify-between w-full lg:w-64 shrink-0 bg-[#0d1017] border-b lg:border-b-0 lg:border-r border-[#212635] p-4 space-y-6`}
      >
        <div className="space-y-6">
          <div className="hidden lg:flex items-center gap-3 pb-4 border-b border-[#1f2433]">
            <div className="h-10 px-1.5 py-1 rounded-full bg-white flex items-center shrink-0">
              <img
                src={RY_AGRI_CONTACT.logoUrl}
                alt="RY AGRI Botswana"
                className="h-full w-auto object-contain rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black tracking-tight text-white">RY AGRI PORTAL</div>
              <div className="text-[10px] text-red-400 font-bold uppercase tracking-wider truncate">
                {session.user.role === 'owner' ? 'Owner Console' : 'Staff Console'}
              </div>
            </div>
          </div>

          <nav className="space-y-1.5 text-xs">
            {visibleNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-red-600 text-white'
                      : 'text-gray-300 hover:bg-[#161a26] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        active ? 'bg-white text-red-700' : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account & Navigation Footer */}
        <div className="space-y-3 pt-4 border-t border-[#1f2433] text-xs">
          <div className="bg-[#141824] border border-[#242a3a] rounded-xl p-3 space-y-1">
            <div className="font-bold text-white truncate">{session.user.displayName}</div>
            <div className="text-[11px] text-gray-400 font-mono truncate">
              @{session.user.username} &middot; {session.user.branch}
            </div>
          </div>

          {session.user.id !== 'env-owner' && (
            <button
              type="button"
              onClick={() => {
                setPassChangeError(null);
                setCurrentPass('');
                setNewPass('');
                setPasswordModalOpen(true);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#161a26] hover:bg-[#1e2434] border border-[#293042] text-gray-200 font-semibold flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-red-400" />
              <span>Change My Password</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToStorefront}
            className="w-full px-3 py-2 rounded-lg bg-[#161a26] hover:bg-[#1e2434] border border-[#293042] text-gray-200 font-semibold flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-red-400" />
            <span>View Public Website</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full px-3 py-2 rounded-lg bg-[#211216] hover:bg-red-950 border border-red-900/50 text-red-300 font-semibold flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-[#0d1017] border-b border-[#212635] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
              {activeTab === 'requests' && 'Customer Details & Requests'}
              {activeTab === 'machinery' && 'Machinery Inventory & Pictures'}
              {activeTab === 'branches' && 'Botswana Depots & Contact Details'}
              {activeTab === 'staff' && 'Staff Accounts & Access Passwords'}
            </h1>
            <p className="text-xs text-gray-400">
              {activeTab === 'requests' &&
                'Follow up on farmer quotations, CEDA/NDB pro-formas, and mobile field service dispatches.'}
              {activeTab === 'machinery' &&
                'Upload equipment photos, update BWP pricing, and manage tractor & implement stock.'}
              {activeTab === 'branches' &&
                'Keep depot addresses, office phones, and WhatsApp lines synchronized across the storefront.'}
              {activeTab === 'staff' &&
                'Create dealership staff logins, assign branch access, and reset passwords securely.'}
            </p>
          </div>

          <button
            type="button"
            disabled={loadingData}
            onClick={() => loadPortalData(session)}
            className="px-3.5 py-2 rounded-lg bg-[#161a26] hover:bg-[#1f2536] border border-[#2a3042] text-xs font-semibold text-gray-200 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-red-400 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </header>

        <div className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'requests' && (
            <RequestsManager
              token={session.token}
              inquiries={inquiries}
              serviceRequests={serviceRequests}
              onInquiryUpdated={(updated) =>
                setInquiries((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
              }
              onServiceRequestUpdated={(updated) =>
                setServiceRequests((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
              }
              onToast={onToast}
            />
          )}

          {activeTab === 'machinery' && (
            <MachineryManager
              token={session.token}
              role={session.user.role}
              inventory={inventory}
              onInventoryUpdated={onInventoryUpdated}
              onToast={onToast}
            />
          )}

          {activeTab === 'branches' && session.user.role === 'owner' && (
            <BranchesManager
              token={session.token}
              branches={branches}
              onBranchesUpdated={onBranchesUpdated}
              onToast={onToast}
            />
          )}

          {activeTab === 'staff' && session.user.role === 'owner' && (
            <StaffManager
              token={session.token}
              currentUserId={session.user.id}
              users={staffUsers}
              onUsersUpdated={setStaffUsers}
              onToast={onToast}
            />
          )}
        </div>
      </div>

      {/* Change Own Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1118] border border-[#252a3a] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">Change Your Password</h4>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="p-1.5 rounded-lg bg-[#181c28] text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passChangeError && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
                {passChangeError}
              </div>
            )}

            <form onSubmit={handleOwnPasswordUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-300 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Min 8 chars (letters + number/symbol)"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#181c28] text-gray-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPass}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                >
                  {changingPass ? 'Updating...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
