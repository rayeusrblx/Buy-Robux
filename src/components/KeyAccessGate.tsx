import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  Power,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { RobloxPlusHexIcon } from './RobloxIcons';
import { playTourSound } from './OnboardingTour';

export interface AccessKeyItem {
  id: string;
  key: string;
  durationLabel: string;
  durationMs: number | null;
  createdAt: number;
  expiresAt: number | null;
}

export type DurationPresetId = '1m' | '1h' | '24h' | '7d' | '30d' | 'lifetime' | 'custom';
export type CustomDurationUnit = 'seconds' | 'minutes' | 'hours' | 'days';

export function formatRemainingDuration(expiresAt: number | null, now: number): string {
  if (expiresAt === null) return 'Lifetime';
  const remainingMs = expiresAt - now;
  if (remainingMs <= 0) return 'Expired';

  const totalSecs = Math.ceil(remainingMs / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hrs = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  if (days > 0) {
    return `${days}d ${hrs.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m`;
  }
  return `${hrs.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs
    .toString()
    .padStart(2, '0')}s`;
}

export function buildDurationConfig(
  preset: DurationPresetId,
  customAmount: string,
  customUnit: CustomDurationUnit
): { durationMs: number | null; durationLabel: string } | null {
  if (preset === '1m') return { durationMs: 60 * 1000, durationLabel: '1 Minute' };
  if (preset === '1h') return { durationMs: 3600 * 1000, durationLabel: '1 Hour' };
  if (preset === '24h') return { durationMs: 24 * 3600 * 1000, durationLabel: '24 Hours' };
  if (preset === '7d') return { durationMs: 7 * 24 * 3600 * 1000, durationLabel: '7 Days' };
  if (preset === '30d') return { durationMs: 30 * 24 * 3600 * 1000, durationLabel: '30 Days' };
  if (preset === 'lifetime') return { durationMs: null, durationLabel: 'Lifetime' };

  const num = parseInt(customAmount.trim(), 10);
  if (!Number.isFinite(num) || num <= 0) return null;

  const multipliers: Record<CustomDurationUnit, number> = {
    seconds: 1000,
    minutes: 60 * 1000,
    hours: 3600 * 1000,
    days: 24 * 3600 * 1000,
  };
  const unitLabels: Record<CustomDurationUnit, string> = {
    seconds: num === 1 ? 'Second' : 'Seconds',
    minutes: num === 1 ? 'Minute' : 'Minutes',
    hours: num === 1 ? 'Hour' : 'Hours',
    days: num === 1 ? 'Day' : 'Days',
  };

  return {
    durationMs: num * multipliers[customUnit],
    durationLabel: `${num} ${unitLabels[customUnit]}`,
  };
}

export function generateRandomKeyValue(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  const seg = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `key-${seg(4)}-${seg(4)}`;
}

interface KeyAccessGateProps {
  open: boolean;
  accessKeys: AccessKeyItem[];
  colorTheme?: 'light' | 'dark';
  lockNotice?: string | null;
  fakeDeleted: boolean;
  adminAuthenticated: boolean;
  adminAuthConfigured: boolean;
  storagePersistent?: boolean;
  onAdminClaim: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  onAdminLogin: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  onToggleFakeDelete: (next: boolean) => Promise<{ ok: boolean; error?: string }>;
  onUnlockWithKey: (rawKey: string) => Promise<{ ok: boolean; error?: string }>;
  onCreateKey: (
    keyValue: string,
    durationMs: number | null,
    durationLabel: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteKey: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

export function KeyAccessGate({
  open,
  accessKeys,
  colorTheme = 'light',
  lockNotice = null,
  fakeDeleted,
  adminAuthenticated,
  adminAuthConfigured,
  storagePersistent = true,
  onAdminClaim,
  onAdminLogin,
  onToggleFakeDelete,
  onUnlockWithKey,
  onCreateKey,
  onDeleteKey,
}: KeyAccessGateProps) {
  const [view, setView] = useState<'gate' | 'admin-password' | 'admin'>('gate');
  const [keyInput, setKeyInput] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [adminPwdInput, setAdminPwdInput] = useState('');
  const [adminPwdError, setAdminPwdError] = useState<string | null>(null);
  const [adminAuthBusy, setAdminAuthBusy] = useState(false);
  const [showAdminPwd, setShowAdminPwd] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Key creation form state
  const [newKeyInput, setNewKeyInput] = useState('');
  const [durationPreset, setDurationPreset] = useState<DurationPresetId>('24h');
  const [customAmount, setCustomAmount] = useState('12');
  const [customUnit, setCustomUnit] = useState<CustomDurationUnit>('hours');
  const [createBusy, setCreateBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [adminMessage, setAdminMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fakeDeleteBusy, setFakeDeleteBusy] = useState(false);
  const [fakeDeleteErr, setFakeDeleteErr] = useState<string | null>(null);

  const isDark = colorTheme === 'dark';

  useEffect(() => {
    if (!open) return;
    setView('gate');
    setGateError(lockNotice || null);
    setUnlockBusy(false);
    setAdminPwdInput('');
    setAdminPwdError(null);
    setAdminAuthBusy(false);
    setShowAdminPwd(false);
    setFakeDeleteErr(null);
  }, [open, lockNotice]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open]);

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockBusy) return;
    setGateError(null);
    setUnlockBusy(true);
    try {
      const res = await onUnlockWithKey(keyInput);
      if (!res.ok) {
        playTourSound('tap');
        setGateError(res.error || 'Invalid access key.');
        return;
      }
      playTourSound('finish');
      setGateError(null);
      setKeyInput('');
    } catch {
      playTourSound('tap');
      setGateError('Unable to check access key right now. Please try again.');
    } finally {
      setUnlockBusy(false);
    }
  };

  const handleAdminPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminAuthBusy) return;
    const cleanPwd = adminPwdInput.trim();
    if (cleanPwd.length < 4) {
      playTourSound('tap');
      setAdminPwdError(
        adminAuthConfigured
          ? 'Incorrect passcode. Please try again.'
          : 'Passcode must be at least 4 characters.'
      );
      return;
    }

    setAdminAuthBusy(true);
    setAdminPwdError(null);
    try {
      const res = adminAuthConfigured
        ? await onAdminLogin(cleanPwd)
        : await onAdminClaim(cleanPwd);
      if (!res.ok) {
        playTourSound('tap');
        setAdminPwdError(res.error || 'Incorrect passcode. Please try again.');
        return;
      }
      playTourSound('next');
      setAdminPwdInput('');
      setAdminPwdError(null);
      setAdminMessage(null);
      setView('admin');
    } catch {
      playTourSound('tap');
      setAdminPwdError('Unable to verify admin passcode right now.');
    } finally {
      setAdminAuthBusy(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createBusy) return;
    const trimmed = newKeyInput.trim();
    if (!trimmed) {
      setAdminMessage({ type: 'err', text: 'Enter a key name or click Random.' });
      return;
    }
    const dur = buildDurationConfig(durationPreset, customAmount, customUnit);
    if (!dur) {
      setAdminMessage({ type: 'err', text: 'Enter a valid positive duration.' });
      return;
    }
    setCreateBusy(true);
    setAdminMessage(null);
    try {
      const res = await onCreateKey(trimmed, dur.durationMs, dur.durationLabel);
      if (!res.ok) {
        setAdminMessage({ type: 'err', text: res.error || 'Could not create key.' });
        return;
      }
      playTourSound('next');
      setNewKeyInput('');
      setAdminMessage({
        type: storagePersistent ? 'ok' : 'err',
        text: storagePersistent
          ? `Created key "${trimmed}" (${dur.durationLabel}) globally for all devices.`
          : `Created "${trimmed}" in temporary memory only — bind SITE_STATUS_KV in Cloudflare so other devices & countries can use it.`,
      });
    } catch {
      setAdminMessage({ type: 'err', text: 'Could not save key. Try again.' });
    } finally {
      setCreateBusy(false);
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    setAdminMessage(null);
    try {
      const res = await onDeleteKey(id);
      if (!res.ok) {
        setAdminMessage({ type: 'err', text: res.error || 'Could not delete key.' });
        return;
      }
      playTourSound('tap');
    } catch {
      setAdminMessage({ type: 'err', text: 'Could not delete key.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleTriggerFakeDelete = async () => {
    setFakeDeleteErr(null);
    setFakeDeleteBusy(true);
    try {
      const res = await onToggleFakeDelete(!fakeDeleted);
      if (!res.ok) {
        setFakeDeleteErr(res.error || 'Could not update site status.');
        return;
      }
      playTourSound('tap');
    } catch {
      setFakeDeleteErr('Unable to update site status. Try again.');
    } finally {
      setFakeDeleteBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="key-access-gate-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[10px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={view === 'gate' ? 'Key Access Required' : 'Key Admin Panel'}
        >
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className={`w-full rounded-[18px] border shadow-[0_24px_60px_rgba(0,0,0,0.28)] overflow-hidden transition-colors ${
              view === 'admin' ? 'max-w-[540px]' : 'max-w-[430px]'
            } ${
              isDark
                ? 'bg-[#171B24] border-[#2A3142] text-[#F3F4F6]'
                : 'bg-white border-[#e6e7ec] text-[#202225]'
            }`}
          >
            <AnimatePresence mode="wait">
              {view === 'gate' ? (
                <motion.div
                  key="gate-view"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                >
                  {/* Header matching other modals */}
                  <div
                    className={`px-6 pt-5 pb-3.5 border-b flex items-center justify-between gap-3 ${
                      isDark ? 'border-[#242936]' : 'border-[#f0f1f4]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <RobloxPlusHexIcon
                        className={`w-[24px] h-[24px] ${isDark ? 'invert brightness-200' : ''}`}
                      />
                      <div>
                        <h2 className="text-[17px] font-bold leading-tight tracking-[-0.015em]">
                          Key Access
                        </h2>
                        <p
                          className={`text-[12px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Enter your access key to continue
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 bg-[#eef2ff] border border-[#dce4ff] text-[#2558FF] text-[11.5px] font-bold px-2.5 py-1 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Locked</span>
                    </span>
                  </div>

                  {/* Body */}
                  <form onSubmit={handleConfirmSubmit} className="px-6 py-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="website-access-key-input"
                        className="block text-[12px] font-semibold mb-1.5"
                      >
                        Access Key
                      </label>
                      <div
                        className={`h-[44px] px-3.5 rounded-[11px] border flex items-center gap-2.5 transition-colors focus-within:border-[#2558FF] ${
                          gateError
                            ? 'border-[#ef4444]'
                            : isDark
                              ? 'bg-[#11141B] border-[#2A3142]'
                              : 'bg-white border-[#dce0e8]'
                        }`}
                      >
                        <KeyRound
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        />
                        <input
                          id="website-access-key-input"
                          type="text"
                          autoFocus
                          autoCapitalize="none"
                          autoCorrect="off"
                          autoComplete="off"
                          spellCheck={false}
                          value={keyInput}
                          onChange={(e) => {
                            setKeyInput(e.target.value);
                            if (gateError) setGateError(null);
                          }}
                          placeholder="Enter access key..."
                          className={`w-full bg-transparent text-[14px] font-semibold focus:outline-none ${
                            isDark
                              ? 'text-white placeholder-[#6B7280]'
                              : 'text-[#202225] placeholder-[#8E9297]'
                          }`}
                        />
                      </div>

                      {gateError && (
                        <p className="mt-1.5 text-[12px] font-semibold text-[#ef4444]">
                          {gateError}
                        </p>
                      )}

                      {!storagePersistent && (
                        <div
                          className={`mt-2 rounded-[10px] border p-2.5 text-[11.5px] leading-snug ${
                            isDark
                              ? 'bg-[#2A1718] border-[#5C2629] text-[#FCA5A5]'
                              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                          }`}
                        >
                          Cloud storage (<span className="font-bold">SITE_STATUS_KV</span>) is not bound
                          to this Worker yet, so keys won&apos;t sync to other devices or countries. Open{' '}
                          <span className="font-bold">Admin Panel</span> for the 1-step Cloudflare KV binding.
                        </div>
                      )}
                    </div>

                    {/* Confirm Key Button + Admin Panel Button directly underneath */}
                    <div className="space-y-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={unlockBusy}
                        className="w-full h-[44px] rounded-[11px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] disabled:opacity-60 text-white text-[14.5px] font-bold transition-colors cursor-pointer shadow-[0_4px_14px_rgba(37,88,255,0.28)]"
                      >
                        {unlockBusy ? 'Checking Key...' : 'Confirm Key'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playTourSound('tap');
                          setAdminPwdInput('');
                          setAdminPwdError(null);
                          setShowAdminPwd(false);
                          setAdminMessage(null);
                          setView(adminAuthenticated ? 'admin' : 'admin-password');
                        }}
                        className={`w-full h-[42px] rounded-[11px] text-[14px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                          isDark
                            ? 'bg-[#222836] hover:bg-[#2C3447] text-[#F3F4F6]'
                            : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                        }`}
                      >
                        <KeyRound className="w-4 h-4" />
                        <span>Admin Panel</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : view === 'admin-password' ? (
                <motion.div
                  key="admin-password-view"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                >
                  <div
                    className={`px-6 pt-5 pb-3.5 border-b flex items-center justify-between gap-3 ${
                      isDark ? 'border-[#242936]' : 'border-[#f0f1f4]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <RobloxPlusHexIcon
                        className={`w-[24px] h-[24px] ${isDark ? 'invert brightness-200' : ''}`}
                      />
                      <div>
                        <h2 className="text-[17px] font-bold leading-tight tracking-[-0.015em]">
                          {adminAuthConfigured ? 'Admin Panel' : 'Set Admin Passcode'}
                        </h2>
                        <p
                          className={`text-[12px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          {adminAuthConfigured
                            ? 'Enter admin passcode to unlock Admin Panel'
                            : 'Create an admin passcode (4+ chars) to manage global keys'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playTourSound('tap');
                        setView('gate');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                      }`}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => void handleAdminPasswordSubmit(e)}
                    className="px-6 py-5 space-y-3.5"
                  >
                    <div>
                      <label
                        htmlFor="gate-admin-password-input"
                        className="block text-[12px] font-semibold mb-1.5"
                      >
                        {adminAuthConfigured ? 'Admin Passcode' : 'New Admin Passcode'}
                      </label>
                      <div
                        className={`h-[44px] px-3.5 rounded-[11px] border flex items-center gap-2.5 transition-colors focus-within:border-[#2558FF] ${
                          adminPwdError
                            ? 'border-[#ef4444]'
                            : isDark
                              ? 'bg-[#11141B] border-[#2A3142]'
                              : 'bg-white border-[#dce0e8]'
                        }`}
                      >
                        <Lock
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        />
                        <input
                          id="gate-admin-password-input"
                          type={showAdminPwd ? 'text' : 'password'}
                          autoFocus
                          value={adminPwdInput}
                          onChange={(e) => {
                            setAdminPwdInput(e.target.value);
                            if (adminPwdError) setAdminPwdError(null);
                          }}
                          placeholder={
                            adminAuthConfigured
                              ? 'Enter admin passcode...'
                              : 'Choose a passcode (e.g. 0408)...'
                          }
                          className={`w-full bg-transparent text-[14px] font-semibold focus:outline-none ${
                            isDark
                              ? 'text-white placeholder-[#6B7280]'
                              : 'text-[#202225] placeholder-[#8E9297]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPwd((v) => !v)}
                          aria-label={showAdminPwd ? 'Hide passcode' : 'Show passcode'}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            isDark
                              ? 'text-[#9CA3AF] hover:text-white'
                              : 'text-[#606266] hover:text-[#202225]'
                          }`}
                        >
                          {showAdminPwd ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {adminPwdError && (
                        <p className="mt-1.5 text-[12px] font-semibold text-[#ef4444]">
                          {adminPwdError}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={adminAuthBusy}
                      className="w-full h-[44px] rounded-[11px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] disabled:opacity-60 text-white text-[14.5px] font-bold transition-colors cursor-pointer shadow-[0_4px_14px_rgba(37,88,255,0.28)]"
                    >
                      {adminAuthBusy
                        ? 'Verifying...'
                        : adminAuthConfigured
                          ? 'Unlock Admin Panel'
                          : 'Set Passcode & Continue'}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="admin-view"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.16 }}
                  className="max-h-[88vh] flex flex-col"
                >
                  {/* Admin Header */}
                  <div
                    className={`px-6 pt-4 pb-3.5 border-b flex items-center justify-between gap-3 shrink-0 ${
                      isDark ? 'border-[#242936] bg-[#141821]' : 'border-[#e6e7ec] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RobloxPlusHexIcon
                        className={`w-[22px] h-[22px] shrink-0 ${
                          isDark ? 'invert brightness-200' : ''
                        }`}
                      />
                      <div className="min-w-0">
                        <h2 className="text-[16px] font-bold leading-tight">Admin Panel</h2>
                        <p
                          className={`text-[12px] truncate ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Create keys, set duration &amp; delete keys
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playTourSound('tap');
                        setView('gate');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer shrink-0 ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                      }`}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  </div>

                  {/* Admin Body */}
                  <div className="p-6 space-y-5 overflow-y-auto">
                    {!storagePersistent && (
                      <div
                        className={`rounded-[12px] border p-3.5 space-y-1.5 text-[11.5px] leading-relaxed ${
                          isDark
                            ? 'bg-[#2A1718] border-[#5C2629] text-[#FCA5A5]'
                            : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                        }`}
                      >
                        <div className="font-bold">
                          Cloudflare KV Not Bound Yet (Keys Won&apos;t Sync Across Devices)
                        </div>
                        <p>
                          In Cloudflare Dashboard: go to{' '}
                          <span className="font-bold">Storage &amp; Databases → KV</span> and create
                          a namespace, then open your Worker →{' '}
                          <span className="font-bold">Settings → Bindings → Add → KV Namespace</span>{' '}
                          with variable name <span className="font-bold">SITE_STATUS_KV</span>.
                        </p>
                      </div>
                    )}

                    {/* Create New Key Section */}
                    <form
                      onSubmit={(e) => void handleCreateSubmit(e)}
                      className={`rounded-[14px] border p-4 space-y-3.5 ${
                        isDark
                          ? 'bg-[#11141B] border-[#242936]'
                          : 'bg-[#fafafb] border-[#e6e7ec]'
                      }`}
                    >
                      <div className="text-[13.5px] font-bold">Create Access Key</div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          autoCapitalize="none"
                          autoCorrect="off"
                          autoComplete="off"
                          spellCheck={false}
                          value={newKeyInput}
                          onChange={(e) => {
                            setNewKeyInput(e.target.value);
                            if (adminMessage) setAdminMessage(null);
                          }}
                          placeholder="Enter key name (e.g. vip-key-1)"
                          className={`flex-1 h-[40px] px-3.5 rounded-[10px] border text-[13px] font-semibold focus:outline-none focus:border-[#2558FF] ${
                            isDark
                              ? 'bg-[#171B24] border-[#2A3142] text-white placeholder-[#6B7280]'
                              : 'bg-white border-[#dce0e8] text-[#202225] placeholder-[#8E9297]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setNewKeyInput(generateRandomKeyValue());
                            if (adminMessage) setAdminMessage(null);
                          }}
                          title="Generate random key"
                          className={`px-3 h-[40px] rounded-[10px] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                            isDark
                              ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                              : 'bg-[#eceef2] hover:bg-[#e0e2e8] text-[#202225]'
                          }`}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Random</span>
                        </button>
                      </div>

                      {/* How long it lasts */}
                      <div>
                        <div
                          className={`text-[12px] font-semibold mb-2 flex items-center gap-1.5 ${
                            isDark ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>How long it lasts</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(
                            [
                              { id: '1m', label: '1 Min' },
                              { id: '1h', label: '1 Hour' },
                              { id: '24h', label: '24 Hours' },
                              { id: '7d', label: '7 Days' },
                              { id: '30d', label: '30 Days' },
                              { id: 'lifetime', label: 'Lifetime' },
                              { id: 'custom', label: 'Custom' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDurationPreset(opt.id)}
                              className={`px-3 py-1.5 rounded-[8px] border text-[12px] font-semibold transition-colors cursor-pointer ${
                                durationPreset === opt.id
                                  ? 'bg-[#2558FF] border-[#2558FF] text-white'
                                  : isDark
                                    ? 'bg-[#171B24] border-[#2A3142] text-[#D1D5DB] hover:bg-[#1F2533]'
                                    : 'bg-white border-[#dce0e8] text-[#202225] hover:bg-[#f2f3f5]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        {durationPreset === 'custom' && (
                          <div className="mt-2.5 flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              value={customAmount}
                              onChange={(e) => setCustomAmount(e.target.value)}
                              className={`w-[96px] h-[38px] px-3 rounded-[9px] border text-[13px] font-bold focus:outline-none focus:border-[#2558FF] ${
                                isDark
                                  ? 'bg-[#171B24] border-[#2A3142] text-white'
                                  : 'bg-white border-[#dce0e8] text-[#202225]'
                              }`}
                            />
                            <select
                              value={customUnit}
                              onChange={(e) =>
                                setCustomUnit(e.target.value as CustomDurationUnit)
                              }
                              className={`flex-1 h-[38px] px-3 rounded-[9px] border text-[13px] font-semibold focus:outline-none focus:border-[#2558FF] ${
                                isDark
                                  ? 'bg-[#171B24] border-[#2A3142] text-white'
                                  : 'bg-white border-[#dce0e8] text-[#202225]'
                              }`}
                            >
                              <option value="seconds">Seconds</option>
                              <option value="minutes">Minutes</option>
                              <option value="hours">Hours</option>
                              <option value="days">Days</option>
                            </select>
                          </div>
                        )}
                      </div>

                      {adminMessage && (
                        <div
                          className={`text-[12px] font-semibold ${
                            adminMessage.type === 'ok' ? 'text-[#059669]' : 'text-[#ef4444]'
                          }`}
                        >
                          {adminMessage.text}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={createBusy}
                        className="w-full h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] disabled:opacity-60 text-white text-[13.5px] font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{createBusy ? 'Saving Key...' : 'Create Key'}</span>
                      </button>
                    </form>

                    {/* Active & Created Keys List */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[13.5px] font-bold">
                          Keys ({accessKeys.length})
                        </span>
                        <span
                          className={`text-[11.5px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Click Use to fill &amp; confirm
                        </span>
                      </div>

                      {accessKeys.length === 0 ? (
                        <div
                          className={`py-7 text-center rounded-[12px] border text-[13px] ${
                            isDark
                              ? 'border-[#242936] text-[#9CA3AF]'
                              : 'border-[#e6e7ec] text-[#606266]'
                          }`}
                        >
                          No access keys exist. Create a key above to unlock the website.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
                          {accessKeys.map((item) => {
                            const remainingText = formatRemainingDuration(item.expiresAt, now);
                            const isExpired = remainingText === 'Expired';
                            return (
                              <div
                                key={item.id}
                                className={`rounded-[12px] border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                                  isDark
                                    ? 'bg-[#11141B] border-[#242936]'
                                    : 'bg-white border-[#e6e7ec]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <code className="text-[13.5px] font-bold truncate">
                                      {item.key}
                                    </code>
                                    <span
                                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                                        isExpired
                                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                                          : 'bg-[#ECFDF5] text-[#059669]'
                                      }`}
                                    >
                                      {remainingText}
                                    </span>
                                  </div>
                                  <div
                                    className={`text-[11.5px] mt-0.5 ${
                                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                    }`}
                                  >
                                    Duration: {item.durationLabel}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {!isExpired && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKeyInput(item.key);
                                        setGateError(null);
                                        setView('gate');
                                        playTourSound('tap');
                                      }}
                                      className={`px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                                        isDark
                                          ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                                          : 'bg-[#eef2ff] hover:bg-[#dce4ff] text-[#2558FF]'
                                      }`}
                                    >
                                      Use
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void navigator.clipboard?.writeText(item.key).catch(() => {});
                                      setCopiedId(item.id);
                                      window.setTimeout(() => {
                                        setCopiedId((prev) => (prev === item.id ? null : prev));
                                      }, 1400);
                                    }}
                                    aria-label={`Copy ${item.key}`}
                                    className={`p-1.5 rounded-[8px] transition-colors cursor-pointer ${
                                      isDark
                                        ? 'text-[#9CA3AF] hover:bg-[#222836] hover:text-white'
                                        : 'text-[#606266] hover:bg-[#f2f4f5] hover:text-[#202225]'
                                    }`}
                                  >
                                    {copiedId === item.id ? (
                                      <Check className="w-3.5 h-3.5 text-[#059669]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingId === item.id}
                                    onClick={() => void handleDeleteClick(item.id)}
                                    aria-label={`Delete ${item.key}`}
                                    className={`p-1.5 rounded-[8px] transition-colors cursor-pointer disabled:opacity-50 ${
                                      isDark
                                        ? 'text-[#F87171] hover:bg-[#2E1F25]'
                                        : 'text-[#dc2626] hover:bg-[#fef2f2]'
                                    }`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Fake Delete Global Shutdown Card */}
                    <div
                      className={`rounded-[14px] border p-4 space-y-3 ${
                        isDark
                          ? 'bg-[#1D1216] border-[#4B2028]'
                          : 'bg-[#FEF2F2]/75 border-[#FECACA]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[13.5px] font-bold text-[#DC2626]">
                            Website Control
                          </div>
                          <p
                            className={`text-[12px] mt-0.5 leading-relaxed ${
                              isDark ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                            }`}
                          >
                            Enabling <span className="font-bold">Fake Delete</span> replaces the
                            entire website for everyone with a black maintenance screen until
                            restored.
                          </p>
                        </div>
                        <span
                          className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                            fakeDeleted
                              ? 'bg-[#DC2626] text-white'
                              : 'bg-[#ECFDF5] text-[#059669]'
                          }`}
                        >
                          {fakeDeleted ? 'Shut Down' : 'Online'}
                        </span>
                      </div>

                      <p
                        className={`text-[11.5px] font-medium ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Hold the bottom-right corner for 5 seconds on the maintenance screen to
                        restore access.
                      </p>

                      {fakeDeleteErr && (
                        <p className="text-[12px] font-semibold text-[#DC2626]">{fakeDeleteErr}</p>
                      )}

                      <button
                        type="button"
                        disabled={fakeDeleteBusy}
                        onClick={() => void handleTriggerFakeDelete()}
                        className={`w-full h-[40px] rounded-[10px] text-white text-[13.5px] font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 ${
                          fakeDeleted
                            ? 'bg-[#10B981] hover:bg-[#059669]'
                            : 'bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                        <span>
                          {fakeDeleteBusy
                            ? 'Updating...'
                            : fakeDeleted
                              ? 'Re-activate Website'
                              : 'Fake Delete'}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playTourSound('tap');
                        setView('gate');
                      }}
                      className={`w-full h-[40px] rounded-[10px] text-[13.5px] font-bold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                      }`}
                    >
                      Back to Confirm Key
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
