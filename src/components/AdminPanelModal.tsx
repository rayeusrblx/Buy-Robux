import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  DollarSign,
  HelpCircle,
  Hexagon,
  KeyRound,
  LayoutTemplate,
  Lock,
  Maximize2,
  Minimize2,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Terminal,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { RobloxPlusHexIcon, RobuxCoinIcon, VerifiedBadgeIcon } from './RobloxIcons';
import { playTourSound } from './OnboardingTour';
import {
  AccessKeyItem,
  buildDurationConfig,
  CustomDurationUnit,
  DurationPresetId,
  formatRemainingDuration,
  generateRandomKeyValue,
} from './KeyAccessGate';

export type AdminTabId =
  | 'account'
  | 'robux-bonus'
  | 'key-access'
  | 'friends'
  | 'auto-gifter'
  | 'model-style';

export type ConfirmationStyle = 'modal' | 'banner';

export interface AdminFriend {
  id: string;
  displayName: string;
  username: string;
  avatarColor: string;
  avatarUrl?: string;
}

export interface AutoGiftQueueItem {
  id: string;
  source: 'Comment' | 'Donut' | 'Galaxy' | 'Super Chat';
  recipient: string;
  amount: number;
  status: 'queued' | 'sent';
}

export interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  displayName: string;
  username: string;
  avatarUrl: string;
  verifiedBadge: boolean;
  robloxPlusBadge: boolean;
  colorTheme: 'light' | 'dark';
  compactBalance: boolean;
  robuxBalance: number;
  activePlanId: string | null;
  friends: AdminFriend[];
  onSaveAccount: (payload: {
    displayName: string;
    username: string;
    robuxBalance: number;
  }) => void;
  onToggleVerified: (val: boolean) => void;
  onToggleRobloxPlusBadge: (val: boolean) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onToggleCompactBalance: (val: boolean) => void;
  onSyncFromRoblox: (query: string) => Promise<void>;
  onSelectPlanId: (planId: string | null) => void;
  onAddFriend: (usernameOrId: string) => Promise<void> | void;
  onRemoveFriend: (id: string) => void;
  onImportFriends: () => void;
  onSaveFriendsList: () => void;
  onClearFriends: () => void;
  onSendRobuxToFriend: (friend: AdminFriend) => void;
  onDeductRobux: (amount: number, recipient: string, reason: string) => boolean;
  confirmationStyle: ConfirmationStyle;
  onChangeConfirmationStyle: (style: ConfirmationStyle) => void;
  onPreviewBannerStyle: () => void;
  accessKeys: AccessKeyItem[];
  activeAccessKey: AccessKeyItem | null;
  onCreateKey: (
    keyValue: string,
    durationMs: number | null,
    durationLabel: string
  ) => { ok: boolean; error?: string };
  onDeleteKey: (id: string) => void;
  onExtendActiveKey: () => void;
  onLockWebsite: () => void;
  onShowToast: (msg: string) => void;
}

const ROBUX_PRESETS = [0, 170, 1000, 10000, 49400, 100000];

export function formatRobuxDisplay(amount: number, compact: boolean): string {
  if (!compact || amount < 10000) return amount.toLocaleString();
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B+`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M+`;
  return `${(amount / 1_000).toFixed(1).replace(/\.0$/, '')}K+`;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-[44px] h-[24px] rounded-full p-[2px] transition-colors cursor-pointer shrink-0 flex items-center ${
        checked ? 'bg-[#2558FF] justify-end' : 'bg-[#d1d5db] justify-start'
      }`}
    >
      <span className="w-[20px] h-[20px] rounded-full bg-white shadow-sm block" />
    </button>
  );
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

const ADMIN_TOUR_STEPS = {
  1: {
    selector: '[data-admin-tour="balance-section"]',
    title: 'Customize Profile & Robux',
    description:
      'Edit your display name, badges, theme, fullscreen mode, or pick any Robux balance and click Save Account.',
    buttonLabel: 'Next',
  },
  2: {
    selector: '[data-admin-tour="friends-add-row"]',
    title: 'Manage Friends & Recipients',
    description:
      'Add any Roblox username or User ID, import friends, or click Send R$ to gift Robux directly.',
    buttonLabel: 'Next',
  },
  3: {
    selector: '[data-admin-tour="autogifter-controls"]',
    title: 'Automate with Auto Gifter',
    description:
      'Connect YouTube, TikTok, or IndoFinity gifts and test live queue triggers to auto-send Robux.',
    buttonLabel: 'Finish',
  },
} as const;

export function AdminPanelModal({
  open,
  onClose,
  displayName,
  username,
  avatarUrl,
  verifiedBadge,
  robloxPlusBadge,
  colorTheme,
  compactBalance,
  robuxBalance,
  activePlanId,
  friends,
  onSaveAccount,
  onToggleVerified,
  onToggleRobloxPlusBadge,
  onChangeTheme,
  onToggleCompactBalance,
  onSyncFromRoblox,
  onSelectPlanId,
  onAddFriend,
  onRemoveFriend,
  onImportFriends,
  onSaveFriendsList,
  onClearFriends,
  onSendRobuxToFriend,
  onDeductRobux,
  confirmationStyle,
  onChangeConfirmationStyle,
  onPreviewBannerStyle,
  accessKeys,
  activeAccessKey,
  onCreateKey,
  onDeleteKey,
  onExtendActiveKey,
  onLockWebsite,
  onShowToast,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('account');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Account tab local drafts
  const [draftDisplayName, setDraftDisplayName] = useState(displayName);
  const [draftUsername, setDraftUsername] = useState(username);
  const [draftRobux, setDraftRobux] = useState<string>(String(robuxBalance));
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Friends tab local input
  const [friendInput, setFriendInput] = useState('');
  const [addingFriend, setAddingFriend] = useState(false);

  // Auto Gifter state
  const [senderInput, setSenderInput] = useState(username);
  const [verifiedSender, setVerifiedSender] = useState(username);
  const [senderAvatarUrl, setSenderAvatarUrl] = useState(avatarUrl);
  const [verifyingSender, setVerifyingSender] = useState(false);
  const [platform, setPlatform] = useState<'youtube' | 'tiktok' | 'indofinity' | 'both'>('tiktok');
  const [sourceType, setSourceType] = useState<'auto' | 'live' | 'normal'>('auto');
  const [videoUrl, setVideoUrl] = useState('');
  const [wsUrl, setWsUrl] = useState('ws://localhost:62024');
  const [autoConnect, setAutoConnect] = useState(false);
  const [indoConnected, setIndoConnected] = useState(false);
  const [queueItems, setQueueItems] = useState<AutoGiftQueueItem[]>([
    { id: 'q1', source: 'Comment', recipient: 'Stickmasterluke', amount: 100, status: 'queued' },
    { id: 'q2', source: 'Donut', recipient: 'Flamingo', amount: 250, status: 'queued' },
    { id: 'q3', source: 'Super Chat', recipient: 'Stickmasterluke', amount: 500, status: 'queued' },
  ]);
  const [sentCount, setSentCount] = useState<number>(0);

  // Key Access state
  const [newKeyInput, setNewKeyInput] = useState('');
  const [keyDurationPreset, setKeyDurationPreset] = useState<DurationPresetId>('24h');
  const [customDurationAmt, setCustomDurationAmt] = useState('12');
  const [customDurationUnit, setCustomDurationUnit] = useState<CustomDurationUnit>('hours');
  const [keyAdminFeedback, setKeyAdminFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Admin Panel Interactive Guide Tour (UI, Circles, Arrows)
  const [adminTourStep, setAdminTourStep] = useState<1 | 2 | 3 | null>(null);
  const [hasShownAdminTour, setHasShownAdminTour] = useState<boolean>(false);
  const tourCardRef = useRef<HTMLDivElement>(null);
  const [targetRect, setTargetRect] = useState<BoxRect | null>(null);
  const [cardRect, setCardRect] = useState<BoxRect | null>(null);

  useEffect(() => {
    if (open) {
      setDraftDisplayName(displayName);
      setDraftUsername(username);
      setDraftRobux(String(robuxBalance));
      setSenderInput(username);
      setVerifiedSender(username);
      setSenderAvatarUrl(avatarUrl);
      if (!hasShownAdminTour) {
        setActiveTab('account');
        setAdminTourStep(1);
        setHasShownAdminTour(true);
      }
    } else {
      setAdminTourStep(null);
    }
  }, [open, displayName, username, avatarUrl, robuxBalance, hasShownAdminTour]);

  // Live clock for key expiration countdowns
  useEffect(() => {
    if (!open) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  // Sync fullscreen change events
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const measureAdminTour = useCallback(() => {
    if (!adminTourStep || !open) return;
    const stepCfg = ADMIN_TOUR_STEPS[adminTourStep];
    const el = document.querySelector(stepCfg.selector);
    if (el) {
      const r = el.getBoundingClientRect();
      setTargetRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
      });
    } else {
      setTargetRect(null);
    }
    if (tourCardRef.current) {
      const c = tourCardRef.current.getBoundingClientRect();
      setCardRect({
        left: c.left,
        top: c.top,
        width: c.width,
        height: c.height,
        right: c.right,
        bottom: c.bottom,
      });
    }
  }, [adminTourStep, open]);

  useLayoutEffect(() => {
    if (!adminTourStep || !open) return;
    const stepCfg = ADMIN_TOUR_STEPS[adminTourStep];
    const el = document.querySelector(stepCfg.selector);
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    measureAdminTour();
    const raf = requestAnimationFrame(measureAdminTour);
    const t1 = window.setTimeout(measureAdminTour, 90);
    const t2 = window.setTimeout(measureAdminTour, 260);
    window.addEventListener('resize', measureAdminTour);
    window.addEventListener('scroll', measureAdminTour, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measureAdminTour);
      window.removeEventListener('scroll', measureAdminTour, true);
    };
  }, [adminTourStep, open, activeTab, measureAdminTour]);

  const formattedTimer = activeAccessKey
    ? formatRemainingDuration(activeAccessKey.expiresAt, nowMs)
    : 'No Key';

  const parsedDraftRobux = Math.max(0, parseInt(draftRobux.replace(/,/g, '') || '0', 10) || 0);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
        onShowToast('Entered fullscreen mode.');
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
        onShowToast('Returned to windowed mode.');
      }
    } catch {
      setIsFullscreen((prev) => !prev);
      onShowToast(isFullscreen ? 'Returned to windowed mode.' : 'Fullscreen mode toggled.');
    }
  };

  const handleTriggerGiftEvent = (
    source: AutoGiftQueueItem['source'],
    amount: number
  ) => {
    const recipient = friends[queueItems.length % Math.max(1, friends.length)]?.displayName || 'Stickmasterluke';
    const newItem: AutoGiftQueueItem = {
      id: `q-${Date.now()}`,
      source,
      recipient,
      amount,
      status: 'queued',
    };
    setQueueItems((prev) => [newItem, ...prev]);
    onShowToast(`Queued ${source} (+${amount} R$ for ${recipient})`);
  };

  const handleRunQueue = () => {
    const queued = queueItems.filter((i) => i.status === 'queued');
    if (queued.length === 0) {
      onShowToast('Queue is empty — add a test comment or gift first.');
      return;
    }
    const nextItem = queued[0];
    const ok = onDeductRobux(nextItem.amount, nextItem.recipient, nextItem.source);
    if (!ok) {
      onShowToast(`Need ${nextItem.amount.toLocaleString()} R$ in balance to send ${nextItem.source}.`);
      return;
    }
    setQueueItems((prev) =>
      prev.map((q) => (q.id === nextItem.id ? { ...q, status: 'sent' } : q))
    );
    setSentCount((c) => c + 1);
  };

  const isDark = colorTheme === 'dark';

  // Admin Tour Circle & Arrow math
  const tourCfg = adminTourStep ? ADMIN_TOUR_STEPS[adminTourStep] : null;
  const ringRx = targetRect ? Math.min(260, targetRect.width / 2 + 12) : 80;
  const ringRy = targetRect ? Math.min(110, targetRect.height / 2 + 10) : 40;
  const targetCx = targetRect ? targetRect.left + targetRect.width / 2 : 0;
  const targetCy = targetRect ? targetRect.top + targetRect.height / 2 : 0;

  let arrowStart = { x: 0, y: 0 };
  let arrowEnd = { x: 0, y: 0 };
  let arrowCtrl = { x: 0, y: 0 };
  if (targetRect && cardRect) {
    const sx = cardRect.left + cardRect.width / 2;
    const sy = cardRect.top;
    const angle = Math.atan2(targetCy - sy, targetCx - sx);
    const ex = targetCx - Math.cos(angle) * (ringRx + 8);
    const ey = targetCy - Math.sin(angle) * (ringRy + 8);
    arrowStart = { x: sx, y: sy };
    arrowEnd = { x: ex, y: ey };
    arrowCtrl = {
      x: sx + (ex - sx) * 0.35 - 40,
      y: (sy + ey) / 2,
    };
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="admin-panel-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[55] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Settings Admin Panel"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[920px] h-[610px] max-h-[90vh] rounded-[16px] border shadow-2xl flex flex-col overflow-hidden ${
              isDark
                ? 'bg-[#11141B] border-[#262B38] text-[#F3F4F6]'
                : 'bg-white border-[#e2e4ea] text-[#202225]'
            }`}
          >
        {/* Top Modal Header */}
        <div
          className={`px-5 py-3.5 border-b flex items-center justify-between shrink-0 ${
            isDark ? 'border-[#242936] bg-[#141821]' : 'border-[#e6e7ec] bg-white'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <RobloxPlusHexIcon className="w-[22px] h-[22px] shrink-0" />
            <div className="min-w-0">
              <div className="text-[16px] font-bold leading-tight">Settings</div>
              <div className={`text-[12px] truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                Profile, pricing, friends &amp; license security
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playTourSound('tap');
                setActiveTab('account');
                setAdminTourStep(1);
              }}
              className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#1B2234] border-[#335FFF]/50 text-[#8FB0FF] hover:bg-[#232D47]'
                  : 'bg-[#f4f7ff] border-[#dce4ff] text-[#2558FF] hover:bg-[#e8eeff]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>How to Use</span>
            </button>

            <span className="inline-flex items-center bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[12px] font-semibold px-3 py-1 rounded-full tabular-nums">
              Key · {formattedTimer}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Settings"
              className={`p-1.5 rounded-[8px] transition-colors cursor-pointer ${
                isDark ? 'text-[#9CA3AF] hover:bg-[#1F2430]' : 'text-[#606266] hover:bg-[#f2f4f5]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Sidebar + Scrollable Right Pane */}
        <div className="flex flex-col sm:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Left Navigation Column */}
          <aside
            className={`w-[216px] shrink-0 border-r p-3 space-y-1 overflow-y-auto hidden sm:block ${
              isDark ? 'border-[#242936] bg-[#0E1117]' : 'border-[#e6e7ec] bg-[#fafafb]'
            }`}
          >
            {(
              [
                { id: 'account', label: 'Account', icon: User },
                { id: 'robux-bonus', label: 'Robux & Bonus', icon: Hexagon },
                { id: 'key-access', label: 'Key Access', icon: KeyRound },
                { id: 'friends', label: 'Friends', icon: Users, badge: friends.length },
                { id: 'auto-gifter', label: 'Auto Gifter', icon: DollarSign },
                { id: 'model-style', label: 'Model Style', icon: LayoutTemplate },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-[13.5px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#2558FF] text-white shadow-[0_4px_14px_rgba(37,88,255,0.3)]'
                      : isDark
                        ? 'text-[#D1D5DB] hover:bg-[#1B202C]'
                        : 'text-[#232527] hover:bg-[#eef0f3]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-[17px] h-[17px]" strokeWidth={1.9} />
                    <span>{item.label}</span>
                  </span>
                  {'badge' in item && item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : isDark
                            ? 'bg-[#262C3A] text-[#D1D5DB]'
                            : 'bg-[#e6e7ec] text-[#606266]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Mobile Tab Bar */}
          <div
            className={`sm:hidden border-b px-3 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0 ${
              isDark ? 'border-[#242936] bg-[#0E1117]' : 'border-[#e6e7ec] bg-[#fafafb]'
            }`}
          >
            {(
              [
                { id: 'account', label: 'Account' },
                { id: 'robux-bonus', label: 'Robux' },
                { id: 'key-access', label: 'Key' },
                { id: 'friends', label: `Friends (${friends.length})` },
                { id: 'auto-gifter', label: 'Auto Gifter' },
                { id: 'model-style', label: 'Model Style' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#2558FF] text-white'
                    : isDark
                      ? 'bg-[#1B202C] text-[#D1D5DB]'
                      : 'bg-[#f2f4f5] text-[#232527]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Right Pane Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {activeTab === 'account' && (
              <>
                {/* Top Profile Banner Card */}
                <div
                  className={`rounded-[12px] border p-4 flex flex-wrap items-center justify-between gap-4 ${
                    isDark
                      ? 'bg-[#141A29] border-[#293552]'
                      : 'bg-[#f4f7ff]/80 border-[#dce4ff]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={avatarUrl || '/assets/ui/flanguh-pfp.png'}
                      alt={draftDisplayName || 'flanguh'}
                      className="w-[52px] h-[52px] rounded-full object-cover border border-white/60 shadow-xs bg-[#eceef2]"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[16px] font-bold">
                          {draftDisplayName || 'flanguh'}
                        </span>
                        {verifiedBadge && (
                          <VerifiedBadgeIcon className="w-[22px] h-[22px]" />
                        )}
                        {robloxPlusBadge && (
                          <RobloxPlusHexIcon
                            className={`w-[21px] h-[21px] ${isDark ? 'invert brightness-200' : ''}`}
                          />
                        )}
                      </div>
                      <div
                        className={`text-[12px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        @{draftUsername || 'rayeusrblx'} · Saved only on this device
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={async () => {
                      const trimmedUser = draftUsername.trim();
                      const trimmedDisplay = draftDisplayName.trim();
                      const queryToLookup =
                        trimmedUser && trimmedUser !== username
                          ? trimmedUser
                          : trimmedDisplay && trimmedDisplay !== displayName
                            ? trimmedDisplay
                            : trimmedUser || trimmedDisplay;
                      if (!queryToLookup) {
                        onShowToast('Type a Roblox username or User ID first.');
                        return;
                      }
                      setIsSyncing(true);
                      try {
                        await onSyncFromRoblox(queryToLookup);
                      } finally {
                        setIsSyncing(false);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-[8px] text-[12.5px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                      isDark
                        ? 'bg-[#22293A] hover:bg-[#2C354B] text-white'
                        : 'bg-[#e6e8ed] hover:bg-[#d8dbe2] text-[#202225]'
                    }`}
                  >
                    {isSyncing ? 'Syncing...' : 'Sync from Roblox'}
                  </button>
                </div>

                {/* Display Name & Username Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={draftDisplayName}
                      onChange={(e) => setDraftDisplayName(e.target.value)}
                      className={`w-full h-[40px] px-3.5 rounded-[10px] border text-[13.5px] focus:outline-none focus:border-[#2558FF] ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142] text-white'
                          : 'bg-white border-[#dce0e8] text-[#202225]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      value={draftUsername}
                      onChange={(e) => setDraftUsername(e.target.value)}
                      className={`w-full h-[40px] px-3.5 rounded-[10px] border text-[13.5px] focus:outline-none focus:border-[#2558FF] ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142] text-white'
                          : 'bg-white border-[#dce0e8] text-[#202225]'
                      }`}
                    />
                  </div>
                </div>

                {/* BADGES & APPEARANCE */}
                <div
                  className={`pt-4 border-t space-y-4 ${
                    isDark ? 'border-[#242936]' : 'border-[#eceef2]'
                  }`}
                >
                  <div
                    className={`text-[11px] font-bold tracking-[0.06em] uppercase ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    BADGES &amp; APPEARANCE
                  </div>

                  {/* Verified Badge */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <VerifiedBadgeIcon className="w-[24px] h-[24px]" />
                      <div>
                        <div className="text-[13.5px] font-bold">Verified Badge</div>
                        <div
                          className={`text-[12px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Display verified checkmark next to username
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={verifiedBadge}
                      onChange={onToggleVerified}
                      label="Toggle Verified Badge"
                    />
                  </div>

                  {/* Roblox Plus Badge */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <RobloxPlusHexIcon
                        className={`w-[23px] h-[23px] ${isDark ? 'invert brightness-200' : ''}`}
                      />
                      <div>
                        <div className="text-[13.5px] font-bold">Roblox Plus Badge</div>
                        <div
                          className={`text-[12px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Show Roblox+ member icon next to username
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={robloxPlusBadge}
                      onChange={onToggleRobloxPlusBadge}
                      label="Toggle Roblox Plus Badge"
                    />
                  </div>

                  {/* Color Theme */}
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[13.5px] font-bold">Color Theme</div>
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Switch immediately between Light and Dark surfaces
                      </div>
                    </div>
                    <div
                      className={`inline-flex items-center p-1 rounded-[9px] border ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142]'
                          : 'bg-[#f4f5f7] border-[#e2e4ea]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onChangeTheme('light')}
                        className={`px-3 py-1 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          colorTheme === 'light'
                            ? 'bg-white text-[#202225] shadow-xs'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        Light
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTheme('dark')}
                        className={`px-3 py-1 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          colorTheme === 'dark'
                            ? 'bg-[#2558FF] text-white shadow-xs'
                            : 'text-[#606266] hover:text-[#202225]'
                        }`}
                      >
                        Dark
                      </button>
                    </div>
                  </div>

                  {/* Fullscreen Mode */}
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-bold">Fullscreen Mode</span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isFullscreen
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : isDark
                                ? 'bg-[#1E2433] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {isFullscreen ? 'Fullscreen' : 'Windowed'}
                        </span>
                      </div>
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Expand the website cleanly to fill your entire screen
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[12.5px] font-semibold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                          : 'bg-[#f2f3f6] hover:bg-[#e5e7ec] text-[#202225]'
                      }`}
                    >
                      {isFullscreen ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>Exit Fullscreen</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Enter Fullscreen</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* ROBUX BALANCE (Screenshot 2) */}
                <div
                  data-admin-tour="balance-section"
                  className={`pt-4 border-t space-y-3 ${
                    isDark ? 'border-[#242936]' : 'border-[#eceef2]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold tracking-[0.06em] uppercase ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      ROBUX BALANCE
                    </span>
                    <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#2558FF] tabular-nums">
                      Current: {formatRobuxDisplay(robuxBalance, compactBalance)} R$
                    </span>
                  </div>

                  {/* Balance Input + Save Account Button */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex-1 h-[42px] px-3.5 rounded-[10px] border flex items-center gap-2.5 focus-within:border-[#2558FF] ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142]'
                          : 'bg-white border-[#dce0e8]'
                      }`}
                    >
                      <RobuxCoinIcon className="w-[18px] h-[18px] shrink-0" />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={draftRobux}
                        onChange={(e) => setDraftRobux(e.target.value.replace(/[^\d]/g, ''))}
                        className="w-full bg-transparent font-['Montserrat',sans-serif] text-[15px] font-bold focus:outline-none tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveAccount({
                          displayName: draftDisplayName.trim() || 'flanguh',
                          username: draftUsername.trim() || 'rayeusrblx',
                          robuxBalance: parsedDraftRobux,
                        })
                      }
                      className="px-5 h-[42px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] text-white text-[13.5px] font-bold transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(37,88,255,0.25)]"
                    >
                      Save Account
                    </button>
                  </div>

                  {/* Preset Chips */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {ROBUX_PRESETS.map((preset) => {
                      const isSelected = parsedDraftRobux === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setDraftRobux(String(preset));
                            onSaveAccount({
                              displayName: draftDisplayName.trim() || 'flanguh',
                              username: draftUsername.trim() || 'rayeusrblx',
                              robuxBalance: preset,
                            });
                          }}
                          className={`h-[36px] rounded-[8px] border text-[12px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                            isSelected
                              ? 'bg-[#2558FF] border-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#171B24] border-[#2A3142] text-[#E5E7EB] hover:bg-[#1F2533]'
                                : 'bg-white border-[#e2e4ea] text-[#202225] hover:bg-[#f4f5f7]'
                          }`}
                        >
                          <RobuxCoinIcon className="w-[14px] h-[14px]" />
                          <span>{preset.toLocaleString()}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Robux balance toggle */}
                  <div className="pt-2 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13.5px] font-bold">
                          Compact Robux balance (10K+ / M+)
                        </span>
                        <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#2558FF] tabular-nums">
                          {compactBalance
                            ? formatRobuxDisplay(Math.max(robuxBalance, 463723684692), true)
                            : (robuxBalance > 0 ? robuxBalance : 463723684692).toLocaleString()}
                        </span>
                      </div>
                      <div
                        className={`text-[12px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Shorten 10,000+ balances in navbar &amp; badges (10K+ / 1M+)
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={compactBalance}
                      onChange={onToggleCompactBalance}
                      label="Compact Robux balance"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'robux-bonus' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[17px] font-bold">Robux &amp; Bonus</h3>
                  <p className={`text-[12.5px] mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                    Override active Roblox Plus membership tier and test bonus perks.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: null, label: 'Free Tier', desc: 'Standard Robux packages' },
                    { id: 'roblox-plus', label: 'Roblox Plus (£4.99)', desc: '20% off & free private servers' },
                    { id: 'plus-500', label: 'Plus 500 (£8.99)', desc: '+500 Robux monthly stipend' },
                    { id: 'plus-1000', label: 'Plus 1000 (£12.99)', desc: '+1,000 Robux monthly stipend' },
                  ].map((tier) => {
                    const active = activePlanId === tier.id;
                    return (
                      <button
                        key={tier.label}
                        type="button"
                        onClick={() => onSelectPlanId(tier.id)}
                        className={`p-3.5 rounded-[12px] border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#2558FF] border-[#2558FF] text-white shadow-md'
                            : isDark
                              ? 'bg-[#171B24] border-[#2A3142] hover:bg-[#1E2433]'
                              : 'bg-white border-[#e6e7ec] hover:bg-[#f6f7f9]'
                        }`}
                      >
                        <div className="text-[13.5px] font-bold">{tier.label}</div>
                        <div className={`text-[12px] mt-0.5 ${active ? 'text-white/85' : 'text-[#606266]'}`}>
                          {tier.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`p-4 rounded-[12px] border flex items-center justify-between gap-4 ${
                    isDark ? 'bg-[#141A29] border-[#293552]' : 'bg-[#f4f7ff] border-[#dce4ff]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-[#2558FF]" />
                    <div>
                      <div className="text-[13.5px] font-bold">Instant Robux Grant</div>
                      <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                        Add +10,000 R$ directly to your live balance for testing
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveAccount({
                        displayName: draftDisplayName,
                        username: draftUsername,
                        robuxBalance: robuxBalance + 10000,
                      })
                    }
                    className="px-4 py-2 rounded-[8px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12.5px] font-bold cursor-pointer shrink-0"
                  >
                    +10,000 R$
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'key-access' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Key Access</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Create keys, configure how long they last, or delete keys.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onLockWebsite}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                        : 'bg-[#eceef2] hover:bg-[#e0e2e8] text-[#202225]'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Website</span>
                  </button>
                </div>

                {/* Active Unlocked Key Card */}
                {activeAccessKey && (
                  <div
                    className={`p-4 rounded-[12px] border space-y-3 ${
                      isDark ? 'bg-[#171B24] border-[#2A3142]' : 'bg-[#f7f7f8] border-[#e6e7ec]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[12px] font-semibold ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Active License Key
                      </span>
                      <span className="text-[12px] font-semibold text-[#059669] tabular-nums">
                        Active · {formattedTimer}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <code className="text-[15px] font-bold tracking-wider">
                        {activeAccessKey.key}
                      </code>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onExtendActiveKey}
                          className="px-3 py-1.5 rounded-[8px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12px] font-bold cursor-pointer"
                        >
                          Extend (+24h)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard
                              ?.writeText(activeAccessKey.key)
                              .catch(() => {});
                            onShowToast('License key copied to clipboard.');
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer ${
                            isDark
                              ? 'bg-[#22293A] text-white'
                              : 'bg-white border border-[#dcdde3] text-[#202225]'
                          }`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Create Key Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = newKeyInput.trim();
                    if (!clean) {
                      setKeyAdminFeedback({ type: 'err', text: 'Enter a key name first.' });
                      return;
                    }
                    const dur = buildDurationConfig(
                      keyDurationPreset,
                      customDurationAmt,
                      customDurationUnit
                    );
                    if (!dur) {
                      setKeyAdminFeedback({
                        type: 'err',
                        text: 'Enter a valid positive duration.',
                      });
                      return;
                    }
                    const res = onCreateKey(clean, dur.durationMs, dur.durationLabel);
                    if (!res.ok) {
                      setKeyAdminFeedback({
                        type: 'err',
                        text: res.error || 'Could not create key.',
                      });
                      return;
                    }
                    setNewKeyInput('');
                    setKeyAdminFeedback({
                      type: 'ok',
                      text: `Created key "${clean}" (${dur.durationLabel}).`,
                    });
                  }}
                  className={`p-4 rounded-[12px] border space-y-3 ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="text-[13.5px] font-bold">Create New Key</div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newKeyInput}
                      onChange={(e) => {
                        setNewKeyInput(e.target.value);
                        if (keyAdminFeedback) setKeyAdminFeedback(null);
                      }}
                      placeholder="Key name (e.g. vip-key-1)"
                      className={`flex-1 h-[38px] px-3 rounded-[9px] border text-[13px] font-semibold focus:outline-none focus:border-[#2558FF] ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142] text-white'
                          : 'bg-white border-[#dce0e8] text-[#202225]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setNewKeyInput(generateRandomKeyValue())}
                      className={`px-3 h-[38px] rounded-[9px] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#eceef2] hover:bg-[#e0e2e8] text-[#202225]'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Random</span>
                    </button>
                  </div>

                  <div>
                    <div
                      className={`text-[12px] font-semibold mb-1.5 flex items-center gap-1.5 ${
                        isDark ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Duration</span>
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
                          onClick={() => setKeyDurationPreset(opt.id)}
                          className={`px-2.5 py-1 rounded-[8px] border text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            keyDurationPreset === opt.id
                              ? 'bg-[#2558FF] border-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#171B24] border-[#2A3142] text-[#D1D5DB]'
                                : 'bg-white border-[#dce0e8] text-[#202225]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {keyDurationPreset === 'custom' && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={customDurationAmt}
                          onChange={(e) => setCustomDurationAmt(e.target.value)}
                          className={`w-[88px] h-[36px] px-3 rounded-[8px] border text-[12.5px] font-bold ${
                            isDark
                              ? 'bg-[#171B24] border-[#2A3142] text-white'
                              : 'bg-white border-[#dce0e8] text-[#202225]'
                          }`}
                        />
                        <select
                          value={customDurationUnit}
                          onChange={(e) =>
                            setCustomDurationUnit(e.target.value as CustomDurationUnit)
                          }
                          className={`flex-1 h-[36px] px-3 rounded-[8px] border text-[12.5px] font-semibold ${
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

                  {keyAdminFeedback && (
                    <div
                      className={`text-[12px] font-semibold ${
                        keyAdminFeedback.type === 'ok' ? 'text-[#059669]' : 'text-[#ef4444]'
                      }`}
                    >
                      {keyAdminFeedback.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-4 h-[38px] rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12.5px] font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Key</span>
                  </button>
                </form>

                {/* All Keys List */}
                <div className="space-y-2">
                  <div className="text-[13px] font-bold">All Keys ({accessKeys.length})</div>
                  {accessKeys.map((item) => {
                    const remaining = formatRemainingDuration(item.expiresAt, nowMs);
                    const isExpired = remaining === 'Expired';
                    const isCurrent = activeAccessKey?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-[11px] border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                          isDark
                            ? 'bg-[#141821] border-[#242936]'
                            : 'bg-white border-[#e6e7ec]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <code className="text-[13.5px] font-bold">{item.key}</code>
                            {isCurrent && (
                              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#eef2ff] text-[#2558FF]">
                                Current
                              </span>
                            )}
                            <span
                              className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                                isExpired
                                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                                  : 'bg-[#ECFDF5] text-[#059669]'
                              }`}
                            >
                              {remaining}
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
                        <button
                          type="button"
                          onClick={() => onDeleteKey(item.id)}
                          aria-label={`Delete ${item.key}`}
                          className={`p-1.5 rounded-[8px] transition-colors cursor-pointer shrink-0 ${
                            isDark
                              ? 'text-[#F87171] hover:bg-[#2E1F25]'
                              : 'text-[#dc2626] hover:bg-[#fef2f2]'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: FRIENDS (Screenshot 3) */}
            {activeTab === 'friends' && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[17px] font-bold leading-tight">
                      Friends ({friends.length})
                    </h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Manage recipients for Send Robux and Auto Gifter
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onImportFriends}
                    className={`px-3.5 py-1.5 rounded-[8px] text-[12.5px] font-semibold transition-colors cursor-pointer shrink-0 ${
                      isDark
                        ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                        : 'bg-[#eceef2] hover:bg-[#e0e2e8] text-[#202225]'
                    }`}
                  >
                    Import Friends
                  </button>
                </div>

                {/* Add username or User ID row */}
                <form
                  data-admin-tour="friends-add-row"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!friendInput.trim() || addingFriend) return;
                    const value = friendInput.trim();
                    setFriendInput('');
                    setAddingFriend(true);
                    try {
                      await onAddFriend(value);
                    } finally {
                      setAddingFriend(false);
                    }
                  }}
                  className="flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={friendInput}
                    onChange={(e) => setFriendInput(e.target.value)}
                    placeholder="Add username or User ID..."
                    className={`flex-1 h-[40px] px-3.5 rounded-[10px] border text-[13px] focus:outline-none focus:border-[#2558FF] ${
                      isDark
                        ? 'bg-[#171B24] border-[#2A3142] text-white placeholder-[#6B7280]'
                        : 'bg-white border-[#dce0e8] text-[#202225] placeholder-[#8E9297]'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={addingFriend}
                    className="px-5 h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13px] font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {addingFriend ? 'Adding...' : 'Add'}
                  </button>
                </form>

                {/* Friends List */}
                <div className="space-y-2.5">
                  {friends.length === 0 ? (
                    <div
                      className={`py-8 text-center rounded-[12px] border text-[13px] ${
                        isDark
                          ? 'border-[#242936] text-[#9CA3AF]'
                          : 'border-[#e6e7ec] text-[#606266]'
                      }`}
                    >
                      No friends added yet. Enter a username above or click Import Friends.
                    </div>
                  ) : (
                    friends.map((friend) => (
                      <div
                        key={friend.id}
                        className={`rounded-[12px] border px-4 py-3 flex items-center justify-between gap-3 ${
                          isDark
                            ? 'bg-[#141821] border-[#242936]'
                            : 'bg-white border-[#e6e7ec]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {friend.avatarUrl ? (
                            <img
                              src={friend.avatarUrl}
                              alt={friend.displayName}
                              className="w-[38px] h-[38px] rounded-full object-cover shrink-0 border border-black/10 bg-[#eceef2]"
                            />
                          ) : (
                            <div
                              style={{ backgroundColor: friend.avatarColor }}
                              className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[14px] font-extrabold text-[#202225] shrink-0 border border-black/10"
                            >
                              {friend.displayName[0]}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-bold truncate">
                              {friend.displayName}
                            </div>
                            <div
                              className={`text-[12px] truncate ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              @{friend.username}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSendRobuxToFriend(friend)}
                            className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                              isDark
                                ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                                : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                            }`}
                          >
                            Send R$
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFriend(friend.id)}
                            aria-label={`Remove ${friend.displayName}`}
                            className={`p-1.5 rounded-[6px] transition-colors cursor-pointer ${
                              isDark
                                ? 'text-[#9CA3AF] hover:bg-[#222836] hover:text-white'
                                : 'text-[#606266] hover:bg-[#f2f4f5] hover:text-[#202225]'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Bottom Action Row */}
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onSaveFriendsList}
                    className="flex-1 h-[42px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13.5px] font-bold transition-colors cursor-pointer"
                  >
                    Save Friends List
                  </button>
                  <button
                    type="button"
                    onClick={onClearFriends}
                    className={`px-5 h-[42px] rounded-[10px] text-[13px] font-bold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#22191D] hover:bg-[#2E1F25] text-[#F87171]'
                        : 'bg-[#f4f5f7] hover:bg-[#eceef2] text-[#dc2626]'
                    }`}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: AUTO GIFTER (Screenshot 4) */}
            {activeTab === 'auto-gifter' && (
              <div className="space-y-4">
                {/* Summary Header Card */}
                <div
                  className={`rounded-[12px] border p-4 ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[16px] font-bold">Auto Gifter</h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#2558FF]">
                      {indoConnected ? 'Connected' : 'Ready'}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669]">
                      No Restrictions
                    </span>
                  </div>
                  <p
                    className={`text-[12px] mt-1 leading-relaxed ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    Reads Normal &amp; Live YouTube/TikTok comments + IndoFinity Gifts (Donut,
                    Galaxy, Super Chat), then runs Send Robux automatically on repeat.
                  </p>

                  <div className="flex items-center justify-between gap-3 mt-3 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`px-4 py-2 rounded-[10px] text-center min-w-[76px] ${
                          isDark ? 'bg-[#1D2230]' : 'bg-[#f2f3f6]'
                        }`}
                      >
                        <div className="text-[10px] font-bold tracking-wider text-[#606266]">
                          QUEUE
                        </div>
                        <div className="text-[15px] font-extrabold tabular-nums">
                          {queueItems.filter((i) => i.status === 'queued').length}
                        </div>
                      </div>
                      <div
                        className={`px-4 py-2 rounded-[10px] text-center min-w-[76px] ${
                          isDark ? 'bg-[#1D2230]' : 'bg-[#f2f3f6]'
                        }`}
                      >
                        <div className="text-[10px] font-bold tracking-wider text-[#606266]">
                          SENT
                        </div>
                        <div className="text-[15px] font-extrabold tabular-nums">{sentCount}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRunQueue}
                      className="px-4 py-2 rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12px] font-bold cursor-pointer"
                    >
                      Run Next Gift in Queue
                    </button>
                  </div>
                </div>

                {/* 1. Your Roblox Username (Sender) */}
                <div
                  className={`rounded-[12px] border p-3.5 ${
                    isDark
                      ? 'bg-[#0F231C] border-[#1D4E3B]'
                      : 'bg-[#ECFDF5]/80 border-[#A7F3D0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="text-[13px] font-bold">
                      1. Your Roblox Username{' '}
                      <span className="font-normal text-[#606266]">(Sender)</span>
                    </div>
                    <div className="text-[12px] font-semibold text-[#059669] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>Sending as @{verifiedSender}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={senderAvatarUrl || '/assets/ui/flanguh-pfp.png'}
                      alt={verifiedSender}
                      className="w-[34px] h-[34px] rounded-full object-cover shrink-0 bg-[#eceef2]"
                    />
                    <input
                      type="text"
                      value={senderInput}
                      onChange={(e) => setSenderInput(e.target.value)}
                      className={`flex-1 h-[38px] px-3 rounded-[9px] border text-[13px] focus:outline-none focus:border-[#059669] ${
                        isDark
                          ? 'bg-[#141821] border-[#242936] text-white'
                          : 'bg-white border-[#d5dce0] text-[#202225]'
                      }`}
                    />
                    <button
                      type="button"
                      disabled={verifyingSender}
                      onClick={async () => {
                        const clean = senderInput.replace(/^@/, '').trim() || 'rayeusrblx';
                        setVerifyingSender(true);
                        try {
                          const resp = await fetch(
                            `/api/roblox/user?query=${encodeURIComponent(clean)}`
                          );
                          if (resp.ok) {
                            const data = (await resp.json()) as {
                              username: string;
                              avatarUrl?: string | null;
                            };
                            setVerifiedSender(data.username);
                            setSenderInput(data.username);
                            if (data.avatarUrl) setSenderAvatarUrl(data.avatarUrl);
                            onShowToast(`Verified sender @${data.username}`);
                          } else {
                            setVerifiedSender(clean);
                            onShowToast(`Verified sender @${clean}`);
                          }
                        } catch {
                          setVerifiedSender(clean);
                          onShowToast(`Verified sender @${clean}`);
                        } finally {
                          setVerifyingSender(false);
                        }
                      }}
                      className={`px-3.5 h-[38px] rounded-[9px] text-[12.5px] font-bold cursor-pointer shrink-0 disabled:opacity-60 ${
                        isDark
                          ? 'bg-[#1F2937] hover:bg-[#2C3748] text-white'
                          : 'bg-[#e6e8ec] hover:bg-[#d9dce3] text-[#202225]'
                      }`}
                    >
                      {verifyingSender ? 'Verifying...' : 'Verify Username'}
                    </button>
                  </div>
                </div>

                {/* 2. Normal & Live Comments + IndoFinity TikTok API */}
                <div
                  data-admin-tour="autogifter-controls"
                  className={`rounded-[12px] border p-4 space-y-3.5 ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="text-[13.5px] font-bold">
                    2. Normal &amp; Live Comments + IndoFinity TikTok API
                  </div>

                  {/* Platform Segmented Switch */}
                  <div
                    className={`inline-flex items-center p-1 rounded-[10px] gap-1 ${
                      isDark ? 'bg-[#1D2230]' : 'bg-[#f2f3f6]'
                    }`}
                  >
                    {(
                      [
                        { id: 'youtube', label: 'YouTube' },
                        { id: 'tiktok', label: 'TikTok' },
                        { id: 'indofinity', label: 'IndoFinity' },
                        { id: 'both', label: 'Both' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPlatform(p.id)}
                        className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          platform === p.id
                            ? isDark
                              ? 'bg-[#2558FF] text-white shadow-xs'
                              : 'bg-white text-[#202225] shadow-xs'
                            : isDark
                              ? 'text-[#9CA3AF] hover:text-white'
                              : 'text-[#606266] hover:text-[#202225]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {/* Comment Source Type */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                      Comment Source Type:
                    </span>
                    <div
                      className={`inline-flex items-center p-1 rounded-[10px] gap-1 ${
                        isDark ? 'bg-[#1D2230]' : 'bg-[#f2f3f6]'
                      }`}
                    >
                      {(
                        [
                          { id: 'auto', label: 'Auto Detect' },
                          { id: 'live', label: 'Live Stream Chat' },
                          { id: 'normal', label: 'Normal Video Comments' },
                        ] as const
                      ).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setSourceType(src.id)}
                          className={`px-2.5 py-1 rounded-[7px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            sourceType === src.id
                              ? isDark
                                ? 'bg-[#2558FF] text-white shadow-xs'
                                : 'bg-white text-[#202225] shadow-xs'
                              : isDark
                                ? 'text-[#9CA3AF] hover:text-white'
                                : 'text-[#606266] hover:text-[#202225]'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Link input + Load Comments + Paste */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="TikTok video link, live link, or @creator"
                      className={`flex-1 h-[38px] px-3 rounded-[9px] border text-[12.5px] focus:outline-none focus:border-[#2558FF] ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142] text-white'
                          : 'bg-white border-[#dce0e8] text-[#202225]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleTriggerGiftEvent('Comment', 100);
                      }}
                      className="px-4 h-[38px] rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12.5px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Load Comments
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const txt = await navigator.clipboard.readText();
                          if (txt) setVideoUrl(txt);
                        } catch {
                          setVideoUrl('https://www.tiktok.com/@rayeusrblx/live');
                        }
                      }}
                      className={`px-3.5 h-[38px] rounded-[9px] text-[12.5px] font-semibold cursor-pointer ${
                        isDark
                          ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                          : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                      }`}
                    >
                      Paste
                    </button>
                  </div>

                  {/* IndoFinity.com Live API inner panel */}
                  <div
                    className={`rounded-[10px] border p-3.5 space-y-2.5 ${
                      isDark
                        ? 'bg-[#11192D] border-[#29385C]'
                        : 'bg-[#f4f7ff] border-[#dce4ff]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-[12.5px] font-bold">IndoFinity.com Live API</span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            indoConnected
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : isDark
                                ? 'bg-[#1E263B] text-[#9CA3AF]'
                                : 'bg-[#e6e8ec] text-[#606266]'
                          }`}
                        >
                          {indoConnected ? 'Connected' : 'Ready'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(wsUrl).catch(() => {});
                            onShowToast('Webhook URL copied.');
                          }}
                          className={`px-2.5 py-1 rounded-[7px] text-[11.5px] font-semibold border cursor-pointer ${
                            isDark
                              ? 'bg-[#171F33] border-[#2D3B5E] text-white'
                              : 'bg-white border-[#dce0e8] text-[#202225]'
                          }`}
                        >
                          Copy Webhook URL
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIndoConnected((v) => !v);
                            onShowToast(
                              indoConnected
                                ? 'Disconnected from IndoFinity API.'
                                : 'Connected to IndoFinity WebSocket API.'
                            );
                          }}
                          className="px-3 py-1 rounded-[7px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[11.5px] font-bold cursor-pointer"
                        >
                          {indoConnected ? 'Disconnect' : 'Connect IndoFinity'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={wsUrl}
                        onChange={(e) => setWsUrl(e.target.value)}
                        className={`flex-1 h-[34px] px-3 rounded-[8px] border text-[12px] font-mono ${
                          isDark
                            ? 'bg-[#141821] border-[#2A3142] text-white'
                            : 'bg-white border-[#dce0e8] text-[#202225]'
                        }`}
                      />
                      <label className="inline-flex items-center gap-1.5 text-[12px] cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={autoConnect}
                          onChange={(e) => setAutoConnect(e.target.checked)}
                          className="rounded border-[#dce0e8]"
                        />
                        <span>Auto-connect</span>
                      </label>
                    </div>

                    <div className={`text-[11.5px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                      {indoConnected
                        ? 'Listening on ws://localhost:62024 for live gifts'
                        : 'Not connected (start IndoFinity Desktop App)'}
                    </div>

                    {/* Quick simulation chips */}
                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                      {(
                        [
                          { label: '+ Test Comment', source: 'Comment' as const, amt: 100 },
                          { label: '+ 🍩 Donut', source: 'Donut' as const, amt: 250 },
                          { label: '+ 🌌 Galaxy', source: 'Galaxy' as const, amt: 1000 },
                          { label: '+ 💸 Super Chat', source: 'Super Chat' as const, amt: 500 },
                        ]
                      ).map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => handleTriggerGiftEvent(chip.source, chip.amt)}
                          className={`px-2.5 py-1 rounded-full border text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#171F33] border-[#2D3B5E] text-white hover:bg-[#1E2A45]'
                              : 'bg-white border-[#dce0e8] text-[#202225] hover:bg-[#eef2ff]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Queue Feed */}
                  {queueItems.length > 0 && (
                    <div
                      className={`rounded-[10px] border p-3 space-y-2 ${
                        isDark ? 'bg-[#171B24] border-[#242936]' : 'bg-[#fafafb] border-[#e6e7ec]'
                      }`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#606266]">
                        Live Queue Feed
                      </div>
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                        {queueItems.map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between px-3 py-1.5 rounded-[8px] text-[12px] ${
                              isDark ? 'bg-[#11141B]' : 'bg-white border border-[#eceef2]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                                  item.status === 'sent'
                                    ? 'bg-[#ECFDF5] text-[#059669]'
                                    : 'bg-[#eef2ff] text-[#2558FF]'
                                }`}
                              >
                                {item.status === 'sent' ? 'Sent' : 'Queued'}
                              </span>
                              <span className="font-semibold truncate">{item.source}</span>
                              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>
                                → {item.recipient}
                              </span>
                            </div>
                            <span className="font-bold tabular-nums shrink-0">
                              {item.amount.toLocaleString()} R$
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: MODEL STYLE */}
            {activeTab === 'model-style' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Model Style</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose how the final &ldquo;You sent Robux&rdquo; confirmation appears after sending.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onPreviewBannerStyle}
                    className={`px-3.5 py-2 rounded-[8px] text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                        : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                    }`}
                  >
                    Preview Banner
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option 1: Classic Modal Card */}
                  <button
                    type="button"
                    onClick={() => onChangeConfirmationStyle('modal')}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      confirmationStyle === 'modal'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-bold">Classic Modal</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            confirmationStyle === 'modal'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {confirmationStyle === 'modal' ? 'Selected' : 'Default'}
                        </span>
                      </div>
                      <p
                        className={`text-[12px] mt-1 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Centered dialog card with checkmark circle, balance, and OK button.
                      </p>
                    </div>

                    {/* Miniature Visual Preview */}
                    <div
                      className={`rounded-[10px] border p-4 flex flex-col items-center text-center ${
                        isDark
                          ? 'bg-[#171B24] border-[#2A3142]'
                          : 'bg-[#fafafb] border-[#e6e7ec]'
                      }`}
                    >
                      <div className="w-[34px] h-[34px] rounded-full border-[1.5px] border-[#606266] flex items-center justify-center mb-2">
                        <Check className="w-4 h-4 text-[#606266]" strokeWidth={2} />
                      </div>
                      <div className="text-[12px] font-medium mb-2.5">You sent 100 Robux</div>
                      <div className="w-full h-[26px] rounded-[7px] bg-[#2558FF] text-white text-[11px] font-bold flex items-center justify-center">
                        OK
                      </div>
                    </div>
                  </button>

                  {/* Option 2: Compact Banner Pill (Screenshot) */}
                  <button
                    type="button"
                    onClick={() => onChangeConfirmationStyle('banner')}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      confirmationStyle === 'banner'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-bold">Compact Banner</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            confirmationStyle === 'banner'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {confirmationStyle === 'banner' ? 'Selected' : 'Clean Bar'}
                        </span>
                      </div>
                      <p
                        className={`text-[12px] mt-1 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Closes Send Robux and pops a sleek dark &ldquo;You sent Robux&rdquo; bar at the top of the screen.
                      </p>
                    </div>

                    {/* Exact Miniature Visual Preview */}
                    <div className="py-5 flex items-center justify-center">
                      <div className="w-full rounded-[10px] bg-[#26272B] px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-md">
                        <div className="flex items-center gap-2.5">
                          <span className="w-[20px] h-[20px] rounded-full bg-white flex items-center justify-center shrink-0">
                            <Check className="w-[12px] h-[12px] text-[#26272B]" strokeWidth={3} />
                          </span>
                          <span className="text-[12.5px] font-bold text-white">
                            You sent 100 Robux
                          </span>
                        </div>
                        <X className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Admin Panel Interactive Guide Tour (Circles, Arrows, Obsidian Blue-Glow UI) */}
      <AnimatePresence>
        {adminTourStep && tourCfg && (
          <div className="fixed inset-0 z-[80] pointer-events-none" onClick={(e) => e.stopPropagation()}>
            {/* Glowing Blue Circle around Target inside Admin Panel */}
            {targetRect && (
              <motion.div
                key={`admin-ring-${adminTourStep}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                style={{
                  left: targetCx - ringRx,
                  top: targetCy - ringRy,
                  width: ringRx * 2,
                  height: ringRy * 2,
                }}
                className="fixed rounded-[9999px] border-[3px] border-[#3B68FF] shadow-[0_0_26px_rgba(59,104,255,0.95),inset_0_0_14px_rgba(59,104,255,0.35)]"
              >
                <span className="absolute inset-[-6px] rounded-[9999px] border border-dashed border-[#85A6FF]/75 animate-pulse" />
              </motion.div>
            )}

            {/* Animated Pointing Beam Arrow */}
            {targetRect && cardRect && (
              <svg className="fixed inset-0 w-screen h-screen pointer-events-none">
                <defs>
                  <linearGradient id="adminBeamGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#335FFF" />
                    <stop offset="100%" stopColor="#A6C0FF" />
                  </linearGradient>
                  <marker
                    id="adminArrowHead"
                    markerWidth="12"
                    markerHeight="12"
                    refX="9"
                    refY="6"
                    orient="auto"
                  >
                    <path d="M 1 1.5 L 10 6 L 1 10.5 L 3.5 6 Z" fill="#9BB8FF" />
                  </marker>
                </defs>
                <motion.path
                  key={`admin-arrow-${adminTourStep}`}
                  d={`M ${arrowStart.x} ${arrowStart.y} Q ${arrowCtrl.x} ${arrowCtrl.y} ${arrowEnd.x} ${arrowEnd.y}`}
                  fill="none"
                  stroke="url(#adminBeamGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="7 5"
                  markerEnd="url(#adminArrowHead)"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -48 }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
                />
              </svg>
            )}

            {/* Bottom-Centered Floating Obsidian Blue-Glow Guide Card */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto px-4 w-full max-w-[380px]">
              <motion.div
                ref={tourCardRef}
                key={`admin-card-${adminTourStep}`}
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (!target.closest('button')) playTourSound('tap');
                }}
                className="relative rounded-[18px] p-[1.5px] bg-gradient-to-b from-[#6B93FF] via-[#335FFF] to-[#1D3BB8] shadow-[0_0_38px_rgba(51,95,255,0.6),0_18px_40px_rgba(0,0,0,0.65)] cursor-pointer select-none"
              >
                <div className="rounded-[16.5px] bg-[#06080F] px-5 py-4 text-white">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-[32px] h-[32px] rounded-[9px] bg-[#0C1429] border border-[#3B66FF]/60 flex items-center justify-center">
                      {adminTourStep === 1 ? (
                        <User className="w-4 h-4 text-[#789BFF]" />
                      ) : adminTourStep === 2 ? (
                        <Users className="w-4 h-4 text-[#789BFF]" />
                      ) : (
                        <Terminal className="w-4 h-4 text-[#789BFF]" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3].map((idx) => (
                        <span
                          key={idx}
                          className={`h-[4px] rounded-full transition-all ${
                            idx === adminTourStep
                              ? 'w-6 bg-[#4D77FF]'
                              : idx < adminTourStep
                                ? 'w-3 bg-[#335FFF]/70'
                                : 'w-3 bg-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <h4 className="text-[17px] font-extrabold tracking-[-0.015em]">
                    {tourCfg.title}
                  </h4>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#A9B8DA]">
                    {tourCfg.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (adminTourStep === 1) {
                          playTourSound('next');
                          setActiveTab('friends');
                          setAdminTourStep(2);
                        } else if (adminTourStep === 2) {
                          playTourSound('next');
                          setActiveTab('auto-gifter');
                          setAdminTourStep(3);
                        } else {
                          playTourSound('finish');
                          setAdminTourStep(null);
                          setActiveTab('account');
                        }
                      }}
                      className="flex-1 h-[38px] rounded-[10px] bg-gradient-to-r from-[#456FFF] to-[#274DE0] hover:from-[#577FFF] hover:to-[#355CFF] text-white text-[13.5px] font-bold shadow-[0_0_20px_rgba(51,95,255,0.55)] cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>{tourCfg.buttonLabel}</span>
                      {adminTourStep < 3 ? (
                        <ArrowRight className="w-4 h-4" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTourSound('tap');
                        setAdminTourStep(null);
                      }}
                      className="px-3.5 h-[38px] rounded-[10px] bg-white/10 hover:bg-white/15 text-[12.5px] font-semibold text-[#C9D6F2] cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
