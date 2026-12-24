import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Check,
  Copy,
  DollarSign,
  EyeOff,
  Gift,
  GripHorizontal,
  HelpCircle,
  Hexagon,
  Image as ImageIcon,
  KeyRound,
  LayoutGrid,
  LayoutTemplate,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Palette,
  Plus,
  Send,
  ShoppingBag,
  Shuffle,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  Trash2,
  Unlock,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  RobloxKidsBadge,
  RobloxPlusHexIcon,
  RobloxSelectBadge,
  RobloxWordmark,
  RobuxCoinIcon,
  VerifiedBadgeIcon,
} from './RobloxIcons';
import { playTourSound } from './OnboardingTour';
import {
  AgeCheckMode,
  BONUS_BANNER_PRESETS,
  BonusBannerId,
  BuyRobuxUiStyle,
  ConfirmationTickColor,
  DevicePreviewMode,
  FeaturedBundleId,
  GiftBundleOptionStyle,
  GiftButtonColor,
  PAGE_BG_PRESETS,
  PageBgTheme,
  ProfilePresenceStatus,
  SendProcessingStyle,
  SendRobuxFlowStyle,
  SidebarProfileStyle,
  UiDesignMode,
} from '../data/themes';
import { ProfilePresenceIcon } from './ProfileView';
import { TiktokOverlayItem, TiktokOverlayType } from './TiktokOverlayLayer';
import { GiftCardCodeItem } from './RedeemCodesView';
import {
  AccessKeyItem,
  formatRemainingDuration,
} from './KeyAccessGate';

export type AdminTabId =
  | 'account'
  | 'robux-bonus'
  | 'key-access'
  | 'friends'
  | 'auto-gifter'
  | 'model-style'
  | 'theme'
  | 'modes'
  | 'transactions'
  | 'marketplace'
  | 'devices'
  | 'notifications-banners'
  | 'tiktok'
  | 'gift-card';

export type AdminPanelMode = 'normal' | 'breakup';

export type ConfirmationStyle = 'modal' | 'banner';

export interface AdminFriend {
  id: string;
  displayName: string;
  username: string;
  avatarColor: string;
  avatarUrl?: string;
  hasVerifiedBadge?: boolean;
  hasRobloxPlus?: boolean;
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
  pendingFriends: AdminFriend[];
  onAcceptPendingFriend: (friend: AdminFriend) => void;
  onSaveAccount: (payload: {
    displayName: string;
    username: string;
    robuxBalance: number;
  }) => void;
  onToggleVerified: (val: boolean) => void;
  onToggleRobloxPlusBadge: (val: boolean) => void;
  profilePresenceStatus: ProfilePresenceStatus;
  onChangeProfilePresenceStatus: (status: ProfilePresenceStatus) => void;
  ageCheckMode: AgeCheckMode;
  onChangeAgeCheckMode: (mode: AgeCheckMode) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onToggleCompactBalance: (val: boolean) => void;
  onSyncFromRoblox: (query: string) => Promise<void>;
  onSelectPlanId: (planId: string | null) => void;
  onAddFriend: (usernameOrId: string) => Promise<void> | void;
  onRemoveFriend: (id: string) => void;
  onToggleFriendPlus?: (id: string) => void;
  onImportFriends: () => void;
  onSaveFriendsList: () => void;
  onClearFriends: () => void;
  onSendRobuxToFriend: (friend: AdminFriend) => void;
  onDeductRobux: (amount: number, recipient: string, reason: string) => boolean;
  confirmationStyle: ConfirmationStyle;
  onChangeConfirmationStyle: (style: ConfirmationStyle) => void;
  sendProcessingStyle: SendProcessingStyle;
  onChangeSendProcessingStyle: (style: SendProcessingStyle) => void;
  sendFlowStyle: SendRobuxFlowStyle;
  onChangeSendFlowStyle: (style: SendRobuxFlowStyle) => void;
  giftBundleOptionStyle: GiftBundleOptionStyle;
  onChangeGiftBundleOptionStyle: (style: GiftBundleOptionStyle) => void;
  hiddenGiftEditorEnabled: boolean;
  onToggleHiddenGiftEditor: (enabled: boolean) => void;
  onPreviewBannerStyle: () => void;
  pageBgTheme: PageBgTheme;
  onChangePageBgTheme: (bg: PageBgTheme) => void;
  sidebarProfileStyle: SidebarProfileStyle;
  onChangeSidebarProfileStyle: (style: SidebarProfileStyle) => void;
  tickColor: ConfirmationTickColor;
  onChangeTickColor: (color: ConfirmationTickColor) => void;
  giftButtonColor: GiftButtonColor;
  onChangeGiftButtonColor: (color: GiftButtonColor) => void;
  adminPanelMode: AdminPanelMode;
  onChangeAdminPanelMode: (mode: AdminPanelMode) => void;
  buyRobuxUiStyle: BuyRobuxUiStyle;
  onChangeBuyRobuxUiStyle: (style: BuyRobuxUiStyle) => void;
  incomingRobux: number;
  outgoingRobux: number;
  onChangeIncomingRobux: (amount: number) => void;
  onChangeOutgoingRobux: (amount: number) => void;
  onOpenTransactionsPage?: () => void;
  featuredBundle: FeaturedBundleId;
  onChangeFeaturedBundle: (bundle: FeaturedBundleId) => void;
  onOpenMarketplacePage?: () => void;
  deviceMode: DevicePreviewMode;
  onChangeDeviceMode: (mode: DevicePreviewMode) => void;
  fakeRareUsernameEnabled: boolean;
  onToggleFakeRareUsername: (enabled: boolean) => void;
  uiDesignMode: UiDesignMode;
  onChangeUiDesignMode: (mode: UiDesignMode) => void;
  bonusBanner: BonusBannerId;
  onChangeBonusBanner: (banner: BonusBannerId) => void;
  bundleGiftingEnabled: boolean;
  onToggleBundleGifting: (enabled: boolean) => void;
  persistItemOwned: boolean;
  onTogglePersistItemOwned: (enabled: boolean) => void;
  ownedMarketplaceCount: number;
  onResetOwnedMarketplaceItems: () => void;
  accessKeys: AccessKeyItem[];
  activeAccessKey: AccessKeyItem | null;
  onLockWebsite: () => void;
  tiktokItems: TiktokOverlayItem[];
  tiktokLocked: boolean;
  onToggleTiktokLocked: (locked: boolean) => void;
  onAddTiktokItem: (
    type: TiktokOverlayType,
    payload: { text?: string; imageUrl?: string }
  ) => void;
  onUpdateTiktokItem: (id: string, patch: Partial<TiktokOverlayItem>) => void;
  onRemoveTiktokItem: (id: string) => void;
  onClearTiktokItems: () => void;
  giftCardCodes: GiftCardCodeItem[];
  onCreateGiftCard: (code: string, amount: number) => { ok: boolean; error?: string };
  onDeleteGiftCard: (id: string) => void;
  onClearGiftCards: () => void;
  onShowToast: (msg: string) => void;
}

const ADMIN_TABS: {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'account', label: 'Account', shortLabel: 'Account', icon: User },
  { id: 'robux-bonus', label: 'Robux & Bonus', shortLabel: 'Robux', icon: Hexagon },
  { id: 'key-access', label: 'Key Access', shortLabel: 'Key', icon: KeyRound },
  { id: 'friends', label: 'Friends', shortLabel: 'Friends', icon: Users },
  { id: 'auto-gifter', label: 'Auto Gifter', shortLabel: 'Auto Gifter', icon: DollarSign },
  { id: 'model-style', label: 'Model Style', shortLabel: 'Model Style', icon: LayoutTemplate },
  { id: 'theme', label: 'Theme', shortLabel: 'Theme', icon: Palette },
  { id: 'modes', label: 'Modes', shortLabel: 'Modes', icon: LayoutGrid },
  { id: 'transactions', label: 'Transactions', shortLabel: 'Transactions', icon: ArrowLeftRight },
  { id: 'marketplace', label: 'Marketplace', shortLabel: 'Marketplace', icon: ShoppingBag },
  { id: 'devices', label: 'Devices', shortLabel: 'Devices', icon: Smartphone },
  {
    id: 'notifications-banners',
    label: 'Notifications & Banners',
    shortLabel: 'Banners',
    icon: Bell,
  },
  {
    id: 'tiktok',
    label: 'Tiktok',
    shortLabel: 'Tiktok',
    icon: Video,
  },
  {
    id: 'gift-card',
    label: 'Gift Card',
    shortLabel: 'Gift Card',
    icon: Gift,
  },
];

const MINI_WIN_WIDTH = 264;
const MINI_WIN_HEIGHT = 216;

function buildDefaultMiniPositions(): Record<AdminTabId, { x: number; y: number }> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
  const cols = Math.max(1, Math.min(4, Math.floor((vw - 32) / (MINI_WIN_WIDTH + 14))));
  const startX = Math.max(16, Math.round((vw - cols * MINI_WIN_WIDTH - (cols - 1) * 14) / 2));
  const result = {} as Record<AdminTabId, { x: number; y: number }>;

  ADMIN_TABS.forEach((tab, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = Math.min(
      Math.max(12, startX + col * (MINI_WIN_WIDTH + 14)),
      Math.max(12, vw - MINI_WIN_WIDTH - 12)
    );
    const y = Math.min(
      Math.max(52, 58 + row * (MINI_WIN_HEIGHT + 14)),
      Math.max(52, vh - MINI_WIN_HEIGHT - 74)
    );
    result[tab.id] = { x, y };
  });

  return result;
}

function createAllOpenMiniTabs(): Record<AdminTabId, boolean> {
  return {
    account: true,
    'robux-bonus': true,
    'key-access': true,
    friends: true,
    'auto-gifter': true,
    'model-style': true,
    theme: true,
    modes: true,
    transactions: true,
    marketplace: true,
    devices: true,
    'notifications-banners': true,
    tiktok: true,
    'gift-card': true,
  };
}

const ROBUX_PRESETS = [0, 170, 1000, 10000, 49400, 100000];
const GIFT_CARD_AMOUNT_PRESETS = [100, 500, 1000, 5000, 10000, 50000];
const GIFT_CARD_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function sanitizeGiftCardCode(raw: string): string {
  return raw.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
}

function generateRandomGiftCardCode(): string {
  const bytes = new Uint8Array(12);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 12; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const chars = Array.from(bytes, (b) => GIFT_CARD_CHARS[b % GIFT_CARD_CHARS.length]).join('');
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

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
  pendingFriends,
  onAcceptPendingFriend,
  onSaveAccount,
  onToggleVerified,
  onToggleRobloxPlusBadge,
  profilePresenceStatus,
  onChangeProfilePresenceStatus,
  ageCheckMode,
  onChangeAgeCheckMode,
  onChangeTheme,
  onToggleCompactBalance,
  onSyncFromRoblox,
  onSelectPlanId,
  onAddFriend,
  onRemoveFriend,
  onToggleFriendPlus,
  onImportFriends,
  onSaveFriendsList,
  onClearFriends,
  onSendRobuxToFriend,
  onDeductRobux,
  confirmationStyle,
  onChangeConfirmationStyle,
  sendProcessingStyle,
  onChangeSendProcessingStyle,
  sendFlowStyle,
  onChangeSendFlowStyle,
  giftBundleOptionStyle,
  onChangeGiftBundleOptionStyle,
  hiddenGiftEditorEnabled,
  onToggleHiddenGiftEditor,
  onPreviewBannerStyle,
  pageBgTheme,
  onChangePageBgTheme,
  sidebarProfileStyle,
  onChangeSidebarProfileStyle,
  tickColor,
  onChangeTickColor,
  giftButtonColor,
  onChangeGiftButtonColor,
  adminPanelMode,
  onChangeAdminPanelMode,
  buyRobuxUiStyle,
  onChangeBuyRobuxUiStyle,
  incomingRobux,
  outgoingRobux,
  onChangeIncomingRobux,
  onChangeOutgoingRobux,
  onOpenTransactionsPage,
  featuredBundle,
  onChangeFeaturedBundle,
  onOpenMarketplacePage,
  deviceMode,
  onChangeDeviceMode,
  fakeRareUsernameEnabled,
  onToggleFakeRareUsername,
  uiDesignMode,
  onChangeUiDesignMode,
  bonusBanner,
  onChangeBonusBanner,
  bundleGiftingEnabled,
  onToggleBundleGifting,
  persistItemOwned,
  onTogglePersistItemOwned,
  ownedMarketplaceCount,
  onResetOwnedMarketplaceItems,
  accessKeys,
  activeAccessKey,
  onLockWebsite,
  tiktokItems,
  tiktokLocked,
  onToggleTiktokLocked,
  onAddTiktokItem,
  onUpdateTiktokItem,
  onRemoveTiktokItem,
  onClearTiktokItems,
  giftCardCodes,
  onCreateGiftCard,
  onDeleteGiftCard,
  onClearGiftCards,
  onShowToast,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('account');
  const [draftTiktokText, setDraftTiktokText] = useState<string>('');
  const tiktokFileInputRef = useRef<HTMLInputElement | null>(null);
  const [draftGiftCardCode, setDraftGiftCardCode] = useState<string>('');
  const [draftGiftCardAmount, setDraftGiftCardAmount] = useState<string>('1000');
  const [giftCardError, setGiftCardError] = useState<string | null>(null);
  const [copiedGiftCardId, setCopiedGiftCardId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [openMiniTabs, setOpenMiniTabs] = useState<Record<AdminTabId, boolean>>(
    createAllOpenMiniTabs
  );
  const [miniPositions, setMiniPositions] = useState<Record<AdminTabId, { x: number; y: number }>>(
    buildDefaultMiniPositions
  );
  const [miniZOrder, setMiniZOrder] = useState<AdminTabId[]>(() => ADMIN_TABS.map((t) => t.id));

  // Account tab local drafts
  const [draftDisplayName, setDraftDisplayName] = useState(displayName);
  const [draftUsername, setDraftUsername] = useState(username);
  const [draftRobux, setDraftRobux] = useState<string>(String(robuxBalance));
  const [draftIncomingRobux, setDraftIncomingRobux] = useState<string>(String(incomingRobux));
  const [draftOutgoingRobux, setDraftOutgoingRobux] = useState<string>(String(outgoingRobux));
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
      setDraftIncomingRobux(String(incomingRobux));
      setDraftOutgoingRobux(String(outgoingRobux));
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
  }, [
    open,
    displayName,
    username,
    avatarUrl,
    robuxBalance,
    incomingRobux,
    outgoingRobux,
    hasShownAdminTour,
  ]);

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

  const bringMiniToFront = useCallback((tabId: AdminTabId) => {
    setMiniZOrder((prev) => [...prev.filter((id) => id !== tabId), tabId]);
  }, []);

  const toggleMiniTab = useCallback(
    (tabId: AdminTabId) => {
      setOpenMiniTabs((prev) => {
        const nextOpen = !prev[tabId];
        if (nextOpen) {
          bringMiniToFront(tabId);
        }
        return { ...prev, [tabId]: nextOpen };
      });
    },
    [bringMiniToFront]
  );

  const handleSwitchAdminPanelMode = useCallback(
    (nextMode: AdminPanelMode) => {
      if (nextMode === 'breakup') {
        setAdminTourStep(null);
        setOpenMiniTabs(createAllOpenMiniTabs());
        setMiniPositions(buildDefaultMiniPositions());
        setMiniZOrder(ADMIN_TABS.map((t) => t.id));
      }
      onChangeAdminPanelMode(nextMode);
    },
    [onChangeAdminPanelMode]
  );

  const startDragMiniWindow = (
    e: React.PointerEvent<HTMLDivElement>,
    tabId: AdminTabId
  ) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    bringMiniToFront(tabId);
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = miniPositions[tabId] ?? { x: 40, y: 60 };

    const handleMove = (ev: PointerEvent) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nextX = Math.min(Math.max(8, orig.x + (ev.clientX - startX)), Math.max(8, vw - 110));
      const nextY = Math.min(Math.max(8, orig.y + (ev.clientY - startY)), Math.max(8, vh - 60));
      setMiniPositions((prev) => ({
        ...prev,
        [tabId]: { x: nextX, y: nextY },
      }));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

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

  const renderTabContent = (tabId: AdminTabId) => (
    <div className="space-y-5">
      {tabId === 'account' && (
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
                      <div className="flex items-center gap-1">
                        <span className="text-[16px] font-bold">
                          {draftDisplayName || 'flanguh'}
                        </span>
                        {(verifiedBadge || robloxPlusBadge) && (
                          <span className="inline-flex items-center gap-[2px] shrink-0">
                            {verifiedBadge && (
                              <VerifiedBadgeIcon className="w-[22px] h-[22px]" />
                            )}
                            {robloxPlusBadge && (
                              <RobloxPlusHexIcon
                                className={`w-[21px] h-[21px] ${isDark ? 'brightness-0 invert' : ''}`}
                              />
                            )}
                          </span>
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
                        className={`w-[23px] h-[23px] ${isDark ? 'brightness-0 invert' : ''}`}
                      />
                      <div>
                        <div className="text-[13.5px] font-bold">Roblox Plus Badge</div>
                        <div
                          className={`text-[12px] ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Show Roblox+ icon &amp; enable 10% Marketplace discount
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={robloxPlusBadge}
                      onChange={onToggleRobloxPlusBadge}
                      label="Toggle Roblox Plus Badge"
                    />
                  </div>

                  {/* Profile Status (Online / In Game / Studio) */}
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <div className="text-[13.5px] font-bold">Profile Status</div>
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Choose the status dot shown next to your profile picture
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {(
                        [
                          { id: 'online', label: 'Online' },
                          { id: 'in-game', label: 'In Game' },
                          { id: 'studio', label: 'Studio' },
                        ] as { id: ProfilePresenceStatus; label: string }[]
                      ).map((opt) => {
                        const selected = profilePresenceStatus === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeProfilePresenceStatus(opt.id)}
                            className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border text-left transition-colors cursor-pointer ${
                              selected
                                ? isDark
                                  ? 'bg-[#1D2842] border-[#335FFF] text-white'
                                  : 'bg-[#EEF3FF] border-[#335FFF] text-[#202225]'
                                : isDark
                                  ? 'bg-[#171B24] border-[#2A3142] text-[#E5E7EB] hover:bg-[#1E2431]'
                                  : 'bg-[#F8F9FB] border-[#E2E4EA] text-[#202225] hover:bg-[#F0F2F5]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <ProfilePresenceIcon status={opt.id} size="sm" />
                              <span className="text-[13px] font-semibold">{opt.label}</span>
                            </span>
                            {selected && (
                              <span className="w-[18px] h-[18px] rounded-full bg-[#335FFF] text-white flex items-center justify-center shrink-0">
                                <Check className="w-[11px] h-[11px]" strokeWidth={3} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Age Check (Roblox Kids / Roblox Select / Normal Roblox) */}
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <div className="text-[13.5px] font-bold">Age Check</div>
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Choose your Roblox Kids, Roblox Select, or Normal Roblox look
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {(
                        [
                          {
                            id: 'kids',
                            label: 'Roblox Kids',
                            description: 'Blue theme background with the KIDS badge',
                          },
                          {
                            id: 'select',
                            label: 'Roblox Select',
                            description: 'Normal any color theme with the SELECT badge',
                          },
                          {
                            id: 'normal',
                            label: 'Normal Roblox',
                            description: 'Normal theme with no SELECT or KIDS badge',
                          },
                        ] as { id: AgeCheckMode; label: string; description: string }[]
                      ).map((opt) => {
                        const selected = ageCheckMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeAgeCheckMode(opt.id)}
                            className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border text-left transition-colors cursor-pointer ${
                              selected
                                ? isDark
                                  ? 'bg-[#1D2842] border-[#335FFF] text-white'
                                  : 'bg-[#EEF3FF] border-[#335FFF] text-[#202225]'
                                : isDark
                                  ? 'bg-[#171B24] border-[#2A3142] text-[#E5E7EB] hover:bg-[#1E2431]'
                                  : 'bg-[#F8F9FB] border-[#E2E4EA] text-[#202225] hover:bg-[#F0F2F5]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`inline-flex items-center justify-center shrink-0 rounded-[7px] px-2 h-[24px] min-w-[54px] ${
                                  opt.id === 'kids'
                                    ? 'bg-[#2A60FF]'
                                    : isDark
                                      ? 'bg-[#111520] border border-[#2D3548]'
                                      : 'bg-white border border-[#E2E4EA]'
                                }`}
                              >
                                {opt.id === 'kids' ? (
                                  <RobloxKidsBadge compact />
                                ) : opt.id === 'select' ? (
                                  <RobloxSelectBadge compact isDark={isDark} />
                                ) : (
                                  <RobloxWordmark
                                    className={`h-[9px] ${
                                      isDark ? 'text-white' : 'opacity-90'
                                    }`}
                                  />
                                )}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[13px] font-semibold leading-tight">
                                  {opt.label}
                                </span>
                                <span
                                  className={`block text-[11px] leading-snug mt-0.5 ${
                                    isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                  }`}
                                >
                                  {opt.description}
                                </span>
                              </span>
                            </span>
                            {selected && (
                              <span className="w-[18px] h-[18px] rounded-full bg-[#335FFF] text-white flex items-center justify-center shrink-0">
                                <Check className="w-[11px] h-[11px]" strokeWidth={3} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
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
                      <RobuxCoinIcon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isDark ? 'brightness-0 invert' : ''
                        }`}
                      />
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
                          <RobuxCoinIcon
                            className={`w-[14px] h-[14px] ${
                              isSelected || isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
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

            {tabId === 'robux-bonus' && (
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

            {tabId === 'key-access' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Key Access</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      View your active license key. Creating, editing, or removing keys can only be done in the Key System Admin Panel.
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

                {/* Active Unlocked Key Card (Read-Only) */}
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
                )}

                {/* Notice that key edits require the Key System Admin Panel */}
                <div
                  className={`p-4 rounded-[12px] border flex items-start gap-3 ${
                    isDark
                      ? 'bg-[#141821] border-[#242936] text-[#D1D5DB]'
                      : 'bg-[#f8f9fb] border-[#e6e7ec] text-[#393b3d]'
                  }`}
                >
                  <KeyRound className="w-4 h-4 mt-0.5 shrink-0 text-[#2558FF]" />
                  <div className="text-[12.5px] leading-relaxed">
                    You cannot create, edit, or remove keys from here. To manage keys, click{' '}
                    <span className="font-bold">Lock Website</span> and open the{' '}
                    <span className="font-bold">Admin Panel</span> on the Key System screen.
                  </div>
                </div>

                {/* Read-Only All Keys List */}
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
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: FRIENDS (Screenshot 3) */}
            {tabId === 'friends' && (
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

                {/* Pending Requests from People Search */}
                {pendingFriends.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[13px] font-bold flex items-center gap-2">
                      <span>Pending Requests ({pendingFriends.length})</span>
                    </div>
                    {pendingFriends.map((pending) => (
                      <div
                        key={pending.id}
                        className={`rounded-[12px] border px-4 py-3 flex items-center justify-between gap-3 ${
                          isDark
                            ? 'bg-[#141821] border-[#242936]'
                            : 'bg-white border-[#e6e7ec]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {pending.avatarUrl ? (
                            <img
                              src={pending.avatarUrl}
                              alt={pending.displayName}
                              className="w-[38px] h-[38px] rounded-full object-cover shrink-0 border border-black/10 bg-[#eceef2]"
                            />
                          ) : (
                            <div
                              style={{ backgroundColor: pending.avatarColor }}
                              className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[14px] font-extrabold text-[#202225] shrink-0 border border-black/10"
                            >
                              {pending.displayName[0]}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-bold truncate">
                              {pending.displayName}
                            </div>
                            <div
                              className={`text-[12px] truncate ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              @{pending.username}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onAcceptPendingFriend(pending)}
                          className="px-4 h-[32px] rounded-[8px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12.5px] font-bold transition-colors cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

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
                      No friends added yet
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
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-[13.5px] font-bold truncate">
                                {friend.displayName}
                              </span>
                              {friend.hasVerifiedBadge && (
                                <VerifiedBadgeIcon className="w-[14px] h-[14px]" />
                              )}
                              {friend.hasRobloxPlus && (
                                <RobloxPlusHexIcon
                                  className={`w-[14px] h-[14px] ${
                                    isDark ? 'brightness-0 invert' : ''
                                  }`}
                                />
                              )}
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
                          {onToggleFriendPlus && (
                            <button
                              type="button"
                              onClick={() => onToggleFriendPlus(friend.id)}
                              title={
                                friend.hasRobloxPlus
                                  ? 'Remove Roblox Plus badge'
                                  : 'Grant Roblox Plus badge'
                              }
                              className={`px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                friend.hasRobloxPlus
                                  ? 'bg-[#2558FF] text-white'
                                  : isDark
                                    ? 'bg-[#1A202D] hover:bg-[#232B3C] text-[#9CA3AF]'
                                    : 'bg-[#f4f5f7] hover:bg-[#e7e9ef] text-[#606266]'
                              }`}
                            >
                              <span>Plus</span>
                            </button>
                          )}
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
            {tabId === 'auto-gifter' && (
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
            {tabId === 'model-style' && (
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
                      <div
                        className={`w-[34px] h-[34px] rounded-full border-[1.5px] flex items-center justify-center mb-2 ${
                          tickColor === 'green' ? 'border-[#16A34A]' : 'border-[#4B5563]'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 ${
                            tickColor === 'green' ? 'text-[#16A34A]' : 'text-[#4B5563]'
                          }`}
                          strokeWidth={2}
                        />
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

                {/* Sending Loading Screen Selector */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? 'border-[#242936]' : 'border-[#eceef2]'
                  }`}
                >
                  <div className="mb-3">
                    <h4 className="text-[14.5px] font-bold">Sending Loading Style</h4>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose what appears while Robux is sending before showing the final confirmation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Processing Option 1: Blue Button "Processing" */}
                    <button
                      type="button"
                      onClick={() => onChangeSendProcessingStyle('button')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        sendProcessingStyle === 'button'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">Button &ldquo;Processing&rdquo;</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              sendProcessingStyle === 'button'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {sendProcessingStyle === 'button' ? 'Selected' : 'Default'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Keeps the review card visible while the blue button shows a spinner and &ldquo;Processing&rdquo;.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-3.5 grid grid-cols-2 gap-2 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <div className="h-[30px] rounded-[7px] bg-[#2558FF] text-white text-[11px] font-bold flex items-center justify-center gap-1.5">
                          <span className="w-3 h-3 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                          <span>Processing</span>
                        </div>
                        <div
                          className={`h-[30px] rounded-[7px] text-[11px] font-bold flex items-center justify-center opacity-60 ${
                            isDark ? 'bg-[#262C3A] text-white' : 'bg-[#e5e7eb] text-[#202225]'
                          }`}
                        >
                          Edit
                        </div>
                      </div>
                    </button>

                    {/* Processing Option 2: Large White Circle + Blue Spinner + "Sending Robux" */}
                    <button
                      type="button"
                      onClick={() => onChangeSendProcessingStyle('spinner')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        sendProcessingStyle === 'spinner'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">&ldquo;Sending Robux&rdquo; Circle</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              sendProcessingStyle === 'spinner'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {sendProcessingStyle === 'spinner' ? 'Selected' : 'Clean Screen'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Switches to a large spinning white &amp; blue circle with &ldquo;Sending Robux&rdquo; underneath.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border py-3.5 px-4 flex flex-col items-center justify-center text-center ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <div className="w-[34px] h-[34px] rounded-full bg-white border-[3px] border-[#E5E7EB] border-t-[#2558FF] animate-spin shadow-sm mb-2" />
                        <div className="text-[12px] font-medium">Sending Robux</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Gift Bundle Option Step Selector */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? 'border-[#242936]' : 'border-[#eceef2]'
                  }`}
                >
                  <div className="mb-3">
                    <h4 className="text-[14.5px] font-bold">Gift Option Step</h4>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose whether clicking Gift opens the friend picker immediately or shows &ldquo;Choose a option&rdquo; with Headless + Korblox first.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Gift Option 1: Direct Friend Picker */}
                    <button
                      type="button"
                      onClick={() => onChangeGiftBundleOptionStyle('direct')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        giftBundleOptionStyle === 'direct'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">Direct Friend Picker</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              giftBundleOptionStyle === 'direct'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {giftBundleOptionStyle === 'direct' ? 'Selected' : 'Default'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Opens the recipient search &amp; friend list right away for the item you clicked Gift on.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-3 flex items-center gap-2.5 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <img
                          src="/assets/ui/marketplace/korblox-deathspeaker.png"
                          alt=""
                          className="w-[28px] h-[28px] rounded-[6px] bg-[#E5E7EB] p-0.5 object-contain shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-bold truncate">Korblox Deathspeaker</div>
                          <div className={`text-[10.5px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                            17,000 Robux
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Gift Option 2: Choose a option (Item + Headless + Korblox) */}
                    <button
                      type="button"
                      onClick={() => onChangeGiftBundleOptionStyle('choose-option')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        giftBundleOptionStyle === 'choose-option'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">&ldquo;Choose a option&rdquo; + Combo</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              giftBundleOptionStyle === 'choose-option'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {giftBundleOptionStyle === 'choose-option' ? 'Selected' : '2-Step'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Shows &ldquo;Choose a option&rdquo; with your current item + Headless + Korblox before picking a friend.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-2.5 space-y-2 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 text-center">
                          <div
                            className={`rounded-[6px] border p-1.5 ${
                              isDark ? 'border-[#2E3648] bg-[#11141B]' : 'border-[#E5E7EB] bg-white'
                            }`}
                          >
                            <img
                              src="/assets/ui/marketplace/korblox-deathspeaker.png"
                              alt=""
                              className="w-5 h-5 mx-auto object-contain"
                            />
                            <div className="text-[9.5px] font-bold truncate mt-0.5">Korblox</div>
                          </div>
                          <Plus className="w-3 h-3 opacity-70" strokeWidth={2.5} />
                          <div className="rounded-[6px] border border-[#2558FF] bg-[#2558FF]/8 p-1.5">
                            <div className="flex items-center justify-center gap-0.5">
                              <img
                                src="/assets/ui/marketplace/headless-horseman.png"
                                alt=""
                                className="w-4 h-5 object-contain"
                              />
                              <img
                                src="/assets/ui/marketplace/korblox-deathspeaker.png"
                                alt=""
                                className="w-4 h-5 object-contain"
                              />
                            </div>
                            <div className="text-[9.5px] font-bold truncate mt-0.5">Headless + Korblox</div>
                          </div>
                        </div>
                        <div className="h-[22px] rounded-[6px] bg-[#2558FF] text-white text-[10.5px] font-bold flex items-center justify-center">
                          Select
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Send Robux Flow (Standard vs PLS Donate) */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? 'border-[#242936]' : 'border-[#eceef2]'
                  }`}
                >
                  <div className="mb-3">
                    <h4 className="text-[14.5px] font-bold">Send Robux Flow</h4>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose whether Send Robux goes straight to the amount entry or uses the PLS Donate Connect &amp; Buy flow.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Flow Option 1: Standard Send */}
                    <button
                      type="button"
                      onClick={() => onChangeSendFlowStyle('standard')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        sendFlowStyle === 'standard'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">Standard Send</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              sendFlowStyle === 'standard'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {sendFlowStyle === 'standard' ? 'Selected' : 'Default'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Opens the regular custom amount &amp; quick preset chips immediately after choosing a user.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-3 flex items-center justify-center gap-1.5 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        {['25', '50', '100', '200'].map((amt) => (
                          <span
                            key={amt}
                            className={`px-2 py-1 rounded-[6px] text-[10.5px] font-bold ${
                              isDark ? 'bg-[#262C3A] text-white' : 'bg-[#e6e7eb] text-[#202225]'
                            }`}
                          >
                            {amt}
                          </span>
                        ))}
                      </div>
                    </button>

                    {/* Flow Option 2: PLS Donate Connect Flow */}
                    <button
                      type="button"
                      onClick={() => onChangeSendFlowStyle('pls-donate')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        sendFlowStyle === 'pls-donate'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">PLS Donate</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              sendFlowStyle === 'pls-donate'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {sendFlowStyle === 'pls-donate' ? 'Selected' : 'Multi-Step'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Connect PLS Donate &rarr; 4s Connecting &rarr; Amount (500 / 2,500 / 5,450) &rarr; Buy item popup.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-2.5 flex items-center gap-3 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142]'
                            : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <img
                          src="/assets/aistudio/IMG_20261217_174801_0de9bcd1.jpg"
                          alt=""
                          className="w-[34px] h-[34px] rounded-[7px] object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11.5px] font-bold truncate">Connect PLS Donate</div>
                          <div className="mt-1 h-[18px] rounded-[5px] bg-[#2558FF] text-white text-[10px] font-bold flex items-center justify-center w-[72px]">
                            Connect
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: THEME */}
            {tabId === 'theme' && (
              <div className="space-y-6">
                {/* Light Page Background Color Picker */}
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="text-[17px] font-bold">Theme &amp; Background</h3>
                      <p
                        className={`text-[12.5px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Replace the default white background with a soft light color across the page.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {pageBgTheme !== 'white' && !isDark && (
                        <button
                          type="button"
                          onClick={() => onChangePageBgTheme('white')}
                          className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#1F2636] hover:bg-[#2A3347] text-white'
                              : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                          }`}
                        >
                          Reset to White
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onChangeTheme(isDark ? 'light' : 'dark')}
                        className={`px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-[#2558FF] text-white'
                            : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                        }`}
                      >
                        {isDark ? 'Switch to Light Mode' : 'Dark Mode'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PAGE_BG_PRESETS.map((preset) => {
                      const selected = !isDark && pageBgTheme === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            if (isDark) onChangeTheme('light');
                            onChangePageBgTheme(preset.id);
                          }}
                          className={`rounded-[12px] border-2 p-3 text-left transition-all cursor-pointer flex items-center gap-3 ${
                            selected
                              ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_4px_14px_rgba(37,88,255,0.12)]'
                              : isDark
                                ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                                : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              backgroundColor: preset.pageBg,
                              borderColor: preset.borderColor,
                            }}
                            className="w-[34px] h-[34px] rounded-[9px] border shrink-0 flex items-center justify-center shadow-xs"
                          >
                            {selected && (
                              <Check className="w-4 h-4 text-[#2558FF]" strokeWidth={2.8} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold leading-tight truncate">
                              {preset.label}
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 truncate ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              {preset.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`border-t ${isDark ? 'border-[#242936]' : 'border-[#e6e7ec]'}`}
                />

                {/* Sidebar Profile Style Switcher */}
                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-[16px] font-bold">Sidebar Profile Style</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Switch how your profile appears at the top of the left sidebar.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Style 1: Compact Row */}
                    <button
                      type="button"
                      onClick={() => onChangeSidebarProfileStyle('compact')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        sidebarProfileStyle === 'compact'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">Compact Row</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            sidebarProfileStyle === 'compact'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {sidebarProfileStyle === 'compact' ? 'Selected' : 'Default'}
                        </span>
                      </div>

                      {/* Preview matching screenshot 1 */}
                      <div
                        className={`rounded-[10px] border p-3.5 space-y-2.5 ${
                          isDark
                            ? 'bg-[#11141B] border-[#2A3142]'
                            : 'bg-white border-[#e6e7ec]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={avatarUrl || '/assets/ui/flanguh-pfp.png'}
                            alt={displayName}
                            className="w-[24px] h-[24px] rounded-full object-cover bg-[#eceef2] shrink-0"
                          />
                          <span className="flex items-center gap-1 min-w-0">
                            <span className="text-[13.5px] font-semibold truncate">
                              {displayName}
                            </span>
                            {(verifiedBadge || robloxPlusBadge) && (
                              <span className="inline-flex items-center gap-[2px] shrink-0">
                                {verifiedBadge && (
                                  <VerifiedBadgeIcon className="w-[15px] h-[15px]" />
                                )}
                                {robloxPlusBadge && (
                                  <RobloxPlusHexIcon
                                    className={`w-[15px] h-[15px] ${
                                      isDark ? 'brightness-0 invert' : ''
                                    }`}
                                  />
                                )}
                              </span>
                            )}
                          </span>
                        </div>
                        <div
                          className={`flex items-center gap-2.5 opacity-60 text-[12.5px] ${
                            isDark ? 'text-[#D1D5DB]' : 'text-[#232527]'
                          }`}
                        >
                          <img
                            src="/assets/ui/icon-home.png"
                            alt=""
                            className={`w-[18px] h-[18px] object-contain ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span>Home</span>
                        </div>
                      </div>
                    </button>

                    {/* Style 2: Expanded Username Card */}
                    <button
                      type="button"
                      onClick={() => onChangeSidebarProfileStyle('detailed')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        sidebarProfileStyle === 'detailed'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">Expanded Username</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            sidebarProfileStyle === 'detailed'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {sidebarProfileStyle === 'detailed' ? 'Selected' : '2-Line'}
                        </span>
                      </div>

                      {/* Preview matching screenshot 2 */}
                      <div
                        className={`rounded-[10px] border p-3.5 ${
                          isDark
                            ? 'bg-[#11141B] border-[#2A3142]'
                            : 'bg-white border-[#e6e7ec]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={avatarUrl || '/assets/ui/flanguh-pfp.png'}
                            alt={displayName}
                            className="w-[42px] h-[42px] rounded-full object-cover bg-[#eceef2] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-[14px] font-bold leading-tight truncate">
                                {displayName}
                              </span>
                              {(verifiedBadge || robloxPlusBadge) && (
                                <span className="inline-flex items-center gap-[2px] shrink-0">
                                  {verifiedBadge && (
                                    <VerifiedBadgeIcon className="w-[15px] h-[15px]" />
                                  )}
                                  {robloxPlusBadge && (
                                    <RobloxPlusHexIcon
                                      className={`w-[15px] h-[15px] ${
                                        isDark ? 'brightness-0 invert' : ''
                                      }`}
                                    />
                                  )}
                                </span>
                              )}
                            </div>
                            <div
                              className={`text-[12.5px] leading-tight mt-0.5 truncate ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              @{username}
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div
                  className={`border-t ${isDark ? 'border-[#242936]' : 'border-[#e6e7ec]'}`}
                />

                {/* Confirmation Tick Color */}
                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-[16px] font-bold">Confirmation Tick Color</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose whether the checkmark circle on &ldquo;You sent Robux&rdquo; stays black or turns green.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => onChangeTickColor('black')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        tickColor === 'black'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-[42px] h-[42px] rounded-full border-[1.5px] border-[#4B5563] bg-white flex items-center justify-center shrink-0">
                          <Check className="w-[19px] h-[19px] text-[#4B5563]" strokeWidth={1.9} />
                        </div>
                        <div>
                          <div className="text-[14px] font-bold">Black Tick</div>
                          <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                            Classic charcoal checkmark
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          tickColor === 'black'
                            ? 'bg-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {tickColor === 'black' ? 'Selected' : 'Default'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeTickColor('green')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        tickColor === 'green'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-[42px] h-[42px] rounded-full border-[1.5px] border-[#16A34A] bg-white flex items-center justify-center shrink-0">
                          <Check className="w-[19px] h-[19px] text-[#16A34A]" strokeWidth={1.9} />
                        </div>
                        <div>
                          <div className="text-[14px] font-bold">Green Tick</div>
                          <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                            Success green checkmark
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          tickColor === 'green'
                            ? 'bg-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {tickColor === 'green' ? 'Selected' : 'Green'}
                      </span>
                    </button>
                  </div>
                </div>

                <div
                  className={`border-t ${isDark ? 'border-[#242936]' : 'border-[#e6e7ec]'}`}
                />

                {/* Marketplace Gift Button Color */}
                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-[16px] font-bold">Marketplace Gift Button</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose whether the Gift button under Add to cart is green, white, or blue with the Roblox Plus icon.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => onChangeGiftButtonColor('green')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer space-y-3 ${
                        giftButtonColor === 'green'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">Green Button</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            giftButtonColor === 'green'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {giftButtonColor === 'green' ? 'Selected' : 'Default'}
                        </span>
                      </div>
                      <div className="w-full h-[34px] rounded-[8px] bg-[#00B06F] text-white text-[13px] font-bold flex items-center justify-center gap-1.5">
                        <Gift className="w-3.5 h-3.5" strokeWidth={2.2} />
                        <span>Gift</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeGiftButtonColor('white')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer space-y-3 ${
                        giftButtonColor === 'white'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">White Button</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            giftButtonColor === 'white'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {giftButtonColor === 'white' ? 'Selected' : 'White'}
                        </span>
                      </div>
                      <div className="w-full h-[34px] rounded-[8px] bg-white border border-[#DCE0E8] text-[#202225] text-[13px] font-bold flex items-center justify-center gap-1.5">
                        <Gift className="w-3.5 h-3.5" strokeWidth={2.2} />
                        <span>Gift</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeGiftButtonColor('blue')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer space-y-3 ${
                        giftButtonColor === 'blue'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">Blue Button</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            giftButtonColor === 'blue'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {giftButtonColor === 'blue' ? 'Selected' : 'Plus'}
                        </span>
                      </div>
                      <div className="w-full h-[34px] rounded-[8px] bg-[#335FFF] text-white text-[13px] font-bold flex items-center justify-center gap-1.5">
                        <RobloxPlusHexIcon className="w-[15px] h-[15px] brightness-0 invert" />
                        <span>Gift</span>
                      </div>
                    </button>
                  </div>
                </div>

              </div>
            )}
            {/* TAB 8: MODES */}
            {tabId === 'modes' && (
              <div className="space-y-5">
                {/* Roblox Mali UI & Button Style */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="text-[17px] font-bold">Roblox Mali</h3>
                      <p
                        className={`text-[12.5px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Transform how UIs and buttons look across the entire site with glossy 3D pill buttons and elevated Mali cards. You can always turn it back to normal.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next: UiDesignMode = uiDesignMode === 'mali' ? 'normal' : 'mali';
                        onChangeUiDesignMode(next);
                        onShowToast(
                          next === 'mali'
                            ? 'Roblox Mali enabled.'
                            : 'Switched UI back to Normal.'
                        );
                      }}
                      className={`px-4 h-[38px] rounded-[10px] text-[13px] font-bold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                        uiDesignMode === 'mali'
                          ? 'rblx-mali-btn-primary bg-[#059669] hover:bg-[#047857] text-white shadow-[0_4px_12px_rgba(5,150,105,0.28)]'
                          : 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white shadow-[0_4px_12px_rgba(37,88,255,0.28)]'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Roblox Mali</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Normal Roblox UI */}
                    <button
                      type="button"
                      onClick={() => {
                        onChangeUiDesignMode('normal');
                        onShowToast('Switched UI back to Normal.');
                      }}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        uiDesignMode === 'normal'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-bold">Normal</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              uiDesignMode === 'normal'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {uiDesignMode === 'normal' ? 'Selected' : 'Default'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Standard flat Roblox buttons and crisp classic borders.
                        </p>
                      </div>

                      <div
                        className={`rounded-[10px] border p-2.5 flex items-center justify-between gap-2 ${
                          isDark ? 'bg-[#11141B] border-[#2A3142]' : 'bg-[#fafafb] border-[#e6e7ec]'
                        }`}
                      >
                        <div className="h-[26px] px-3 rounded-[7px] bg-[#3a65ff] text-white text-[11px] font-bold flex items-center">
                          Buy
                        </div>
                        <div
                          className={`h-[26px] px-3 rounded-[7px] text-[11px] font-bold flex items-center ${
                            isDark ? 'bg-[#262C3A] text-[#F3F4F6]' : 'bg-[#dcdde3] text-[#202225]'
                          }`}
                        >
                          $4.99
                        </div>
                      </div>
                    </button>

                    {/* Roblox Mali UI */}
                    <button
                      type="button"
                      onClick={() => {
                        onChangeUiDesignMode('mali');
                        onShowToast('Roblox Mali enabled.');
                      }}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        uiDesignMode === 'mali'
                          ? 'border-[#059669] bg-[#059669]/5 shadow-[0_6px_20px_rgba(5,150,105,0.14)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-bold">Roblox Mali</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              uiDesignMode === 'mali'
                                ? 'bg-[#059669] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {uiDesignMode === 'mali' ? 'Enabled' : 'Mali UI'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Elevated rounded Mali cards, frosted nav pills, and glossy 3D tactile capsule buttons.
                        </p>
                      </div>

                      <div
                        className={`rounded-[16px] border p-2.5 flex items-center justify-between gap-2 shadow-sm ${
                          isDark ? 'bg-[#11141B] border-[#2A3142]' : 'bg-white border-[#dce7e2]'
                        }`}
                      >
                        <div className="h-[26px] px-3.5 rounded-full bg-gradient-to-b from-[#10b981] to-[#059669] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_0_#047857] text-white text-[11px] font-bold flex items-center">
                          Buy
                        </div>
                        <div
                          className={`h-[26px] px-3.5 rounded-full text-[11px] font-bold flex items-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_0_rgba(15,23,42,0.16)] ${
                            isDark ? 'bg-[#262C3A] text-[#F3F4F6]' : 'bg-[#eceef4] text-[#202225]'
                          }`}
                        >
                          $4.99
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div
                  className={`pt-4 border-t flex items-start justify-between gap-4 flex-wrap ${
                    isDark ? 'border-[#262B38]' : 'border-[#e6e7ec]'
                  }`}
                >
                  <div>
                    <h3 className="text-[17px] font-bold">Admin Panel Modes</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Switch between the single Admin Panel or break every tab into tiny draggable floating windows.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSwitchAdminPanelMode(
                        adminPanelMode === 'breakup' ? 'normal' : 'breakup'
                      )
                    }
                    className={`px-4 h-[38px] rounded-[10px] text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                      adminPanelMode === 'breakup'
                        ? 'bg-[#059669] hover:bg-[#047857] text-white shadow-[0_4px_12px_rgba(5,150,105,0.28)]'
                        : 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white shadow-[0_4px_12px_rgba(37,88,255,0.28)]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>Admin Panel Breakup</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Normal Admin Panel */}
                  <button
                    type="button"
                    onClick={() => handleSwitchAdminPanelMode('normal')}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      adminPanelMode === 'normal'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-bold">Normal Admin Panel</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            adminPanelMode === 'normal'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {adminPanelMode === 'normal' ? 'Selected' : 'Default'}
                        </span>
                      </div>
                      <p
                        className={`text-[12px] mt-1 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        All settings tabs combined cleanly inside one centered Admin Panel window.
                      </p>
                    </div>

                    <div
                      className={`rounded-[10px] border p-3 flex gap-2 h-[72px] ${
                        isDark ? 'bg-[#11141B] border-[#2A3142]' : 'bg-[#fafafb] border-[#e6e7ec]'
                      }`}
                    >
                      <div
                        className={`w-[36px] rounded-[6px] h-full ${
                          isDark ? 'bg-[#1B2130]' : 'bg-[#e6e8ee]'
                        }`}
                      />
                      <div
                        className={`flex-1 rounded-[6px] h-full ${
                          isDark ? 'bg-[#171B24]' : 'bg-white border border-[#e6e7ec]'
                        }`}
                      />
                    </div>
                  </button>

                  {/* Admin Panel Breakup */}
                  <button
                    type="button"
                    onClick={() => handleSwitchAdminPanelMode('breakup')}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      adminPanelMode === 'breakup'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-bold">Admin Panel Breakup</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            adminPanelMode === 'breakup'
                              ? 'bg-[#2558FF] text-white'
                              : isDark
                                ? 'bg-[#222836] text-[#9CA3AF]'
                                : 'bg-[#eef0f4] text-[#606266]'
                          }`}
                        >
                          {adminPanelMode === 'breakup' ? 'Selected' : 'Mini UIs'}
                        </span>
                      </div>
                      <p
                        className={`text-[12px] mt-1 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Breaks all tabs into separate tiny draggable floating UIs you can open, close, and scroll up/down/left/right.
                      </p>
                    </div>

                    <div
                      className={`rounded-[10px] border p-2 grid grid-cols-3 gap-1.5 h-[72px] ${
                        isDark ? 'bg-[#11141B] border-[#2A3142]' : 'bg-[#fafafb] border-[#e6e7ec]'
                      }`}
                    >
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className={`rounded-[5px] border flex flex-col overflow-hidden ${
                            isDark
                              ? 'bg-[#171B24] border-[#2A3142]'
                              : 'bg-white border-[#dcdfe6]'
                          }`}
                        >
                          <div className="h-[6px] bg-[#2558FF]/80" />
                        </div>
                      ))}
                    </div>
                  </button>
                </div>

                {/* Buy Robux Purchase UI Mode */}
                <div
                  className={`pt-4 border-t space-y-3 ${
                    isDark ? 'border-[#262B38]' : 'border-[#e6e7ec]'
                  }`}
                >
                  <div>
                    <h4 className="text-[14.5px] font-bold">Buy Robux Checkout UI</h4>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose between the solid classic Roblox popups from your screenshots or the transparent frosted glass style.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Classic Roblox */}
                    <button
                      type="button"
                      onClick={() => onChangeBuyRobuxUiStyle('classic')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        buyRobuxUiStyle === 'classic'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-bold">Classic Roblox</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              buyRobuxUiStyle === 'classic'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {buyRobuxUiStyle === 'classic' ? 'Selected' : 'Default'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          Solid white Working... box with teal spinner and classic Purchase successful OK prompt.
                        </p>
                      </div>

                      <div className="rounded-[8px] border border-[#e3e5e8] bg-white px-3 py-2.5 flex items-center justify-between gap-3 text-[#202225]">
                        <div className="flex items-center gap-2 text-[11.5px] text-[#606266]">
                          <span className="w-4 h-4 rounded-full border-2 border-[#1D8576] border-t-transparent inline-block" />
                          <span>Working...</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#202225]">OK</span>
                      </div>
                    </button>

                    {/* Frosted Glass */}
                    <button
                      type="button"
                      onClick={() => onChangeBuyRobuxUiStyle('glass')}
                      className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                        buyRobuxUiStyle === 'glass'
                          ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                            : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-bold">Transparent Glass</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              buyRobuxUiStyle === 'glass'
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {buyRobuxUiStyle === 'glass' ? 'Selected' : 'Glass UI'}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-1 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          See-through frosted glass Working... black orb spinner and blue Okay confirmation card.
                        </p>
                      </div>

                      <div
                        className={`rounded-[8px] border px-3 py-2.5 flex items-center justify-between gap-3 backdrop-blur-md ${
                          isDark
                            ? 'bg-white/10 border-white/20 text-white'
                            : 'bg-white/60 border-[#d6dce8] text-[#111214]'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-[11.5px] font-semibold">
                          <span className="w-4 h-4 rounded-full border-2 border-[#111214] border-t-transparent inline-block" />
                          <span>Working...</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-[5px] bg-[#2558FF] text-white text-[10.5px] font-bold">
                          Okay
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Korblox & Headless Gifting Toggle */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? 'border-[#262B38]' : 'border-[#e6e7ec]'
                  }`}
                >
                  <div
                    className={`rounded-[14px] border p-4 flex items-center justify-between gap-4 ${
                      isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-[#00B06F]" />
                        <h4 className="text-[14.5px] font-bold">
                          Korblox &amp; Headless Gifting
                        </h4>
                      </div>
                      <p
                        className={`text-[12px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Enable or disable the Gift button on Korblox Deathspeaker and Headless Horseman in Marketplace.
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          bundleGiftingEnabled
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {bundleGiftingEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <ToggleSwitch
                        checked={bundleGiftingEnabled}
                        onChange={(next) => {
                          onToggleBundleGifting(next);
                          onShowToast(
                            next
                              ? 'Gifting enabled on Korblox & Headless.'
                              : 'Gifting disabled on Korblox & Headless.'
                          );
                        }}
                        label="Toggle gifting on Korblox and Headless"
                      />
                    </div>
                  </div>
                </div>

                {/* Hidden Bottom-Right Buy Item Editor Toggle */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? 'border-[#262B38]' : 'border-[#e6e7ec]'
                  }`}
                >
                  <div
                    className={`rounded-[14px] border p-4 flex items-center justify-between gap-4 ${
                      isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <EyeOff className="w-4 h-4 text-[#2558FF]" />
                        <h4 className="text-[14.5px] font-bold">
                          Bottom-Right Item Customizer
                        </h4>
                      </div>
                      <p
                        className={`text-[12px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Adds a completely invisible tap zone at the bottom-right corner to edit the PLS Donate Buy item image, title, and price.
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          hiddenGiftEditorEnabled
                            ? 'bg-[#EEF2FF] text-[#2558FF]'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {hiddenGiftEditorEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <ToggleSwitch
                        checked={hiddenGiftEditorEnabled}
                        onChange={(next) => {
                          onToggleHiddenGiftEditor(next);
                          onShowToast(
                            next
                              ? 'Bottom-right item customizer enabled.'
                              : 'Bottom-right item customizer disabled.'
                          );
                        }}
                        label="Toggle bottom-right item customizer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 9: TRANSACTIONS */}
            {tabId === 'transactions' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Transactions</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Customize your Incoming Robux (Currency Purchases) and Outgoing Robux (Purchases) shown on My Transactions.
                    </p>
                  </div>
                  {onOpenTransactionsPage && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenTransactionsPage();
                      }}
                      className={`px-3.5 h-[34px] rounded-[9px] text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                      }`}
                    >
                      Open My Transactions
                    </button>
                  )}
                </div>

                {/* Incoming Robux */}
                <div
                  className={`rounded-[14px] border p-4 space-y-3 ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-bold">Incoming Robux</div>
                      <div
                        className={`text-[11.5px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Shown under Currency Purchases &amp; Incoming Total
                      </div>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#2558FF] tabular-nums">
                      R$ {incomingRobux.toLocaleString()}
                    </span>
                  </div>

                  <input
                    type="number"
                    min={0}
                    value={draftIncomingRobux}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDraftIncomingRobux(raw);
                      const parsed = Math.max(0, Math.floor(Number(raw) || 0));
                      onChangeIncomingRobux(parsed);
                    }}
                    placeholder="0"
                    className={`w-full h-[40px] px-3.5 rounded-[10px] border text-[14px] font-bold tabular-nums focus:outline-none focus:border-[#2558FF] ${
                      isDark
                        ? 'bg-[#171B24] border-[#2A3142] text-white'
                        : 'bg-white border-[#dce0e8] text-[#202225]'
                    }`}
                  />

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[0, 1000, 10000, 24000, 100000].map((preset) => (
                      <button
                        key={`in-${preset}`}
                        type="button"
                        onClick={() => {
                          setDraftIncomingRobux(String(preset));
                          onChangeIncomingRobux(preset);
                        }}
                        className={`px-3 py-1 rounded-[8px] border text-[11.5px] font-bold cursor-pointer transition-colors tabular-nums ${
                          incomingRobux === preset
                            ? 'bg-[#2558FF] border-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#171B24] border-[#2A3142] text-[#D1D5DB] hover:border-[#3A4358]'
                              : 'bg-[#f7f7f8] border-[#e2e5ec] text-[#202225] hover:bg-[#eceef2]'
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Outgoing Robux */}
                <div
                  className={`rounded-[14px] border p-4 space-y-3 ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-bold">Outgoing Robux</div>
                      <div
                        className={`text-[11.5px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Shown under Purchases &amp; Outgoing Total
                      </div>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#2558FF] tabular-nums">
                      R$ {outgoingRobux.toLocaleString()}
                    </span>
                  </div>

                  <input
                    type="number"
                    min={0}
                    value={draftOutgoingRobux}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDraftOutgoingRobux(raw);
                      const parsed = Math.max(0, Math.floor(Number(raw) || 0));
                      onChangeOutgoingRobux(parsed);
                    }}
                    placeholder="0"
                    className={`w-full h-[40px] px-3.5 rounded-[10px] border text-[14px] font-bold tabular-nums focus:outline-none focus:border-[#2558FF] ${
                      isDark
                        ? 'bg-[#171B24] border-[#2A3142] text-white'
                        : 'bg-white border-[#dce0e8] text-[#202225]'
                    }`}
                  />

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[0, 500, 1700, 17000, 50000].map((preset) => (
                      <button
                        key={`out-${preset}`}
                        type="button"
                        onClick={() => {
                          setDraftOutgoingRobux(String(preset));
                          onChangeOutgoingRobux(preset);
                        }}
                        className={`px-3 py-1 rounded-[8px] border text-[11.5px] font-bold cursor-pointer transition-colors tabular-nums ${
                          outgoingRobux === preset
                            ? 'bg-[#2558FF] border-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#171B24] border-[#2A3142] text-[#D1D5DB] hover:border-[#3A4358]'
                              : 'bg-[#f7f7f8] border-[#e2e5ec] text-[#202225] hover:bg-[#eceef2]'
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Save / Reset Row */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const nextIn = Math.max(0, Math.floor(Number(draftIncomingRobux) || 0));
                      const nextOut = Math.max(0, Math.floor(Number(draftOutgoingRobux) || 0));
                      onChangeIncomingRobux(nextIn);
                      onChangeOutgoingRobux(nextOut);
                      setDraftIncomingRobux(String(nextIn));
                      setDraftOutgoingRobux(String(nextOut));
                      onShowToast(
                        `Saved Transactions (In: ${nextIn.toLocaleString()} R$ · Out: ${nextOut.toLocaleString()} R$).`
                      );
                    }}
                    className="flex-1 h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13px] font-bold transition-colors cursor-pointer"
                  >
                    Save Transactions
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftIncomingRobux('0');
                      setDraftOutgoingRobux('0');
                      onChangeIncomingRobux(0);
                      onChangeOutgoingRobux(0);
                      onShowToast('Reset Incoming & Outgoing Robux to 0.');
                    }}
                    className={`px-4 h-[40px] rounded-[10px] text-[12.5px] font-bold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#222836] hover:bg-[#2C3447] text-[#D1D5DB]'
                        : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                    }`}
                  >
                    Reset to 0
                  </button>
                </div>
              </div>
            )}

            {/* TAB 10: MARKETPLACE */}
            {tabId === 'marketplace' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Marketplace</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Choose the featured bundle displayed on Marketplace and inside the Gift modal.
                    </p>
                  </div>
                  {onOpenMarketplacePage && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMarketplacePage();
                      }}
                      className={`px-3.5 h-[34px] rounded-[9px] text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                        isDark
                          ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                          : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                      }`}
                    >
                      Open Marketplace
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Option 1: Korblox Deathspeaker */}
                  <button
                    type="button"
                    onClick={() => {
                      onChangeFeaturedBundle('korblox-deathspeaker');
                      onShowToast('Marketplace bundle switched to Korblox Deathspeaker.');
                    }}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                      featuredBundle === 'korblox-deathspeaker'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-bold">Korblox Deathspeaker</span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          featuredBundle === 'korblox-deathspeaker'
                            ? 'bg-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {featuredBundle === 'korblox-deathspeaker' ? 'Selected' : 'Default'}
                      </span>
                    </div>

                    <div
                      className={`rounded-[10px] p-3 flex items-center gap-3 ${
                        isDark ? 'bg-[#11141B]' : 'bg-[#EDEEF1]'
                      }`}
                    >
                      <img
                        src="/assets/ui/marketplace/korblox-deathspeaker.png"
                        alt="Korblox Deathspeaker"
                        draggable={false}
                        className="w-[54px] h-[54px] object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold truncate">Korblox Deathspeaker</div>
                        <div className="mt-1 inline-flex items-center gap-1.5">
                          <RobuxCoinIcon
                            className={`w-[14px] h-[14px] ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span className="font-['Montserrat',sans-serif] text-[13px] font-bold tabular-nums">
                            17,000
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Option 2: Headless Horseman */}
                  <button
                    type="button"
                    onClick={() => {
                      onChangeFeaturedBundle('headless-horseman');
                      onShowToast('Marketplace bundle switched to Headless Horseman.');
                    }}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                      featuredBundle === 'headless-horseman'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-bold">Headless Horseman</span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          featuredBundle === 'headless-horseman'
                            ? 'bg-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {featuredBundle === 'headless-horseman' ? 'Selected' : '31,000 R$'}
                      </span>
                    </div>

                    <div
                      className={`rounded-[10px] p-3 flex items-center gap-3 ${
                        isDark ? 'bg-[#11141B]' : 'bg-[#EDEEF1]'
                      }`}
                    >
                      <img
                        src="/assets/ui/marketplace/headless-horseman.png"
                        alt="Headless Horseman"
                        draggable={false}
                        className="w-[54px] h-[54px] object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold truncate">Headless Horseman</div>
                        <div className="mt-1 inline-flex items-center gap-1.5">
                          <RobuxCoinIcon
                            className={`w-[14px] h-[14px] ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span className="font-['Montserrat',sans-serif] text-[13px] font-bold tabular-nums">
                            31,000
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Option 3: 8-Bit Royal Crown */}
                  <button
                    type="button"
                    onClick={() => {
                      onChangeFeaturedBundle('8-bit-royal-crown');
                      onShowToast('Marketplace item switched to 8-Bit Royal Crown.');
                    }}
                    className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                      featuredBundle === '8-bit-royal-crown'
                        ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                        : isDark
                          ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                          : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-bold">8-Bit Royal Crown</span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          featuredBundle === '8-bit-royal-crown'
                            ? 'bg-[#2558FF] text-white'
                            : isDark
                              ? 'bg-[#222836] text-[#9CA3AF]'
                              : 'bg-[#eef0f4] text-[#606266]'
                        }`}
                      >
                        {featuredBundle === '8-bit-royal-crown' ? 'Selected' : '39,997 R$'}
                      </span>
                    </div>

                    <div
                      className={`rounded-[10px] p-3 flex items-center gap-3 ${
                        isDark ? 'bg-[#11141B]' : 'bg-[#EDEEF1]'
                      }`}
                    >
                      <img
                        src="/assets/aistudio/IMG_20261222_235036_21806287.jpg"
                        alt="8-Bit Royal Crown"
                        draggable={false}
                        className="w-[54px] h-[54px] object-contain rounded-[6px] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold truncate">8-Bit Royal Crown</div>
                        <div className="mt-1 inline-flex items-center gap-1.5">
                          <RobuxCoinIcon
                            className={`w-[14px] h-[14px] ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span className="font-['Montserrat',sans-serif] text-[13px] font-bold tabular-nums">
                            39,997
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Keep Item Owned Toggle + Reset */}
                <div
                  className={`rounded-[14px] border p-4 flex items-center justify-between gap-4 flex-wrap ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#00B06F]" />
                      <h4 className="text-[14.5px] font-bold">Keep Item Owned</h4>
                    </div>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Keep purchased items as Item Owned when switching to Buy Robux and returning to Marketplace. Disable to reset when leaving Marketplace.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {ownedMarketplaceCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetOwnedMarketplaceItems();
                          onShowToast('Cleared owned Marketplace items.');
                        }}
                        className={`px-3 h-[30px] rounded-[8px] text-[11.5px] font-bold transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                            : 'bg-[#eef0f4] hover:bg-[#e1e4ea] text-[#202225]'
                        }`}
                      >
                        Reset Owned ({ownedMarketplaceCount})
                      </button>
                    )}
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        persistItemOwned
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : isDark
                            ? 'bg-[#222836] text-[#9CA3AF]'
                            : 'bg-[#eef0f4] text-[#606266]'
                      }`}
                    >
                      {persistItemOwned ? 'Enabled' : 'Disabled'}
                    </span>
                    <ToggleSwitch
                      checked={persistItemOwned}
                      onChange={(next) => {
                        onTogglePersistItemOwned(next);
                        onShowToast(
                          next
                            ? 'Keep Item Owned enabled across tabs.'
                            : 'Keep Item Owned disabled — items reset when leaving Marketplace.'
                        );
                      }}
                      label="Toggle Keep Item Owned across tabs"
                    />
                  </div>
                </div>

                {/* Korblox & Headless Gifting Toggle in Marketplace Tab */}
                <div
                  className={`rounded-[14px] border p-4 flex items-center justify-between gap-4 flex-wrap ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Gift className="w-4 h-4 text-[#00B06F]" />
                      <h4 className="text-[14.5px] font-bold">
                        Korblox &amp; Headless Gifting
                      </h4>
                    </div>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Enable or disable the Gift button on Korblox Deathspeaker and Headless Horseman.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        bundleGiftingEnabled
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : isDark
                            ? 'bg-[#222836] text-[#9CA3AF]'
                            : 'bg-[#eef0f4] text-[#606266]'
                      }`}
                    >
                      {bundleGiftingEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <ToggleSwitch
                      checked={bundleGiftingEnabled}
                      onChange={(next) => {
                        onToggleBundleGifting(next);
                        onShowToast(
                          next
                            ? 'Gifting enabled on Korblox & Headless.'
                            : 'Gifting disabled on Korblox & Headless.'
                        );
                      }}
                      label="Toggle gifting on Korblox and Headless in Marketplace"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 11: DEVICES */}
            {tabId === 'devices' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-[17px] font-bold">Devices</h3>
                    <p
                      className={`text-[12.5px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Switch between Mobile, iPad, or PC mode to preview and test any screen size.
                      You can switch back anytime.
                    </p>
                  </div>

                  {deviceMode !== 'pc' && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeDeviceMode('pc');
                        onShowToast('Switched back to PC Mode.');
                      }}
                      className="px-3.5 h-[34px] rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Switch Back to PC
                    </button>
                  )}
                </div>

                <div
                  className={`grid gap-3.5 ${
                    deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
                  }`}
                >
                  {(
                    [
                      {
                        id: 'mobile' as DevicePreviewMode,
                        title: 'Mobile Mode',
                        badge: '390 × 844',
                        desc: 'Phone frame with 3-line menu, tilted block icon, and slide-out sidebar.',
                        Icon: Smartphone,
                      },
                      {
                        id: 'ipad' as DevicePreviewMode,
                        title: 'iPad Mode',
                        badge: '820 × 1000',
                        desc: 'Tablet frame with compact sidebar and balanced 2-column layout.',
                        Icon: Tablet,
                      },
                      {
                        id: 'pc' as DevicePreviewMode,
                        title: 'PC Mode',
                        badge: 'Full Screen',
                        desc: 'Standard full-width desktop layout (default).',
                        Icon: Monitor,
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = deviceMode === opt.id;
                    const IconComp = opt.Icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onChangeDeviceMode(opt.id);
                          onShowToast(`Switched to ${opt.title}.`);
                        }}
                        className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          selected
                            ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                            : isDark
                              ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                              : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <div
                            className={`w-[36px] h-[36px] rounded-[10px] flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#1F2533] text-[#D1D5DB]'
                                  : 'bg-[#eef0f4] text-[#202225]'
                            }`}
                          >
                            <IconComp className="w-[18px] h-[18px]" />
                          </div>
                          <span
                            className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                              selected
                                ? 'bg-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#222836] text-[#9CA3AF]'
                                  : 'bg-[#eef0f4] text-[#606266]'
                            }`}
                          >
                            {selected ? 'Active' : opt.badge}
                          </span>
                        </div>

                        <div>
                          <div className="text-[14.5px] font-bold">{opt.title}</div>
                          <p
                            className={`mt-1 text-[12px] leading-relaxed ${
                              isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Fake Rare Username Mode */}
                <div
                  className={`rounded-[14px] border p-4 flex items-center justify-between gap-4 flex-wrap ${
                    isDark ? 'bg-[#141821] border-[#242936]' : 'bg-white border-[#e6e7ec]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#2558FF]" />
                      <h4 className="text-[14.5px] font-bold">Fake Rare Username</h4>
                    </div>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Launch the custom dark Roblox sign-in screen with see-through keyboard,
                      loud crunchy key sounds, real account lookup, friends, currently wearing
                      items, and created games.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        fakeRareUsernameEnabled
                          ? 'bg-[#2558FF]/15 text-[#2558FF]'
                          : isDark
                            ? 'bg-[#222836] text-[#9CA3AF]'
                            : 'bg-[#eef0f4] text-[#606266]'
                      }`}
                    >
                      {fakeRareUsernameEnabled ? 'Enabled' : 'Off'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !fakeRareUsernameEnabled;
                        onToggleFakeRareUsername(next);
                        if (next) {
                          onClose();
                          onShowToast('Fake Rare Username enabled.');
                        } else {
                          onShowToast('Fake Rare Username disabled.');
                        }
                      }}
                      className={`px-3.5 h-[34px] rounded-[9px] text-[12px] font-bold transition-colors cursor-pointer ${
                        fakeRareUsernameEnabled
                          ? isDark
                            ? 'bg-[#222836] hover:bg-[#2C3447] text-white'
                            : 'bg-[#eef0f4] hover:bg-[#e1e4ea] text-[#202225]'
                          : 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white'
                      }`}
                    >
                      {fakeRareUsernameEnabled ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 12: NOTIFICATIONS & BANNERS */}
            {tabId === 'notifications-banners' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[17px] font-bold">Notifications &amp; Banners</h3>
                  <p
                    className={`text-[12.5px] mt-0.5 ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    Switch the bonus item banner displayed on the Roblox Plus page or customize
                    notification behavior.
                  </p>
                </div>

                {/* Bonus Banner Picker */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h4 className="text-[14.5px] font-bold">Bonus Item Banner</h4>
                      <p
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Choose between the Adopt Me! banner or any custom game bonus banner.
                      </p>
                    </div>
                    {bonusBanner !== 'adopt-me' && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeBonusBanner('adopt-me');
                          onShowToast('Bonus banner reset to Adopt Me! (Default).');
                        }}
                        className={`px-3 h-[32px] rounded-[8px] text-[12px] font-bold transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-[#1D2330] hover:bg-[#262E3F] text-[#D1D5DB]'
                            : 'bg-[#eef0f4] hover:bg-[#e2e5eb] text-[#202225]'
                        }`}
                      >
                        Reset to Adopt Me!
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid gap-3.5 ${
                      deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {BONUS_BANNER_PRESETS.map((preset) => {
                      const selected = bonusBanner === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            onChangeBonusBanner(preset.id);
                            onShowToast(`Bonus banner set to ${preset.label}.`);
                          }}
                          className={`rounded-[14px] border-2 p-3 text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
                            selected
                              ? 'border-[#2558FF] bg-[#2558FF]/5 shadow-[0_6px_20px_rgba(37,88,255,0.12)]'
                              : isDark
                                ? 'border-[#262B38] bg-[#141821] hover:border-[#374151]'
                                : 'border-[#e6e7ec] bg-white hover:border-[#cfd3dc]'
                          }`}
                        >
                          <div className="w-full h-[94px] rounded-[10px] overflow-hidden border border-black/10 bg-[#0d1016] flex items-center justify-center">
                            <img
                              src={preset.imageUrl}
                              alt={`${preset.gameTitle} ${preset.bonusText}`}
                              className={preset.imageClassName}
                              draggable={false}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold truncate">
                                {preset.gameTitle}
                              </div>
                              <div
                                className={`text-[12px] truncate ${
                                  isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                }`}
                              >
                                {preset.bonusText}
                              </div>
                            </div>
                            <span
                              className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                                selected
                                  ? 'bg-[#2558FF] text-white'
                                  : isDark
                                    ? 'bg-[#222836] text-[#9CA3AF]'
                                    : 'bg-[#eef0f4] text-[#606266]'
                              }`}
                            >
                              {selected ? 'Active' : 'Select'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`border-t ${isDark ? 'border-[#242936]' : 'border-[#e6e7ec]'}`}
                />

                {/* Top Notification Banner Settings */}
                <div
                  className={`rounded-[14px] border p-4 flex items-center justify-between gap-3 flex-wrap ${
                    isDark ? 'bg-[#141821] border-[#262B38]' : 'bg-[#f8f9fb] border-[#e6e7ec]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold">Sent Robux Notification Style</div>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Currently set to{' '}
                      <strong>
                        {confirmationStyle === 'banner' ? 'Top Drop-Down Banner' : 'Center Modal'}
                      </strong>
                      .
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const next = confirmationStyle === 'banner' ? 'modal' : 'banner';
                        onChangeConfirmationStyle(next);
                        onShowToast(
                          next === 'banner'
                            ? 'Switched confirmation to Top Drop-Down Banner.'
                            : 'Switched confirmation to Center Modal.'
                        );
                      }}
                      className={`px-3 h-[34px] rounded-[9px] text-[12px] font-bold border transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#1D2330] border-[#2E364A] hover:bg-[#262E3F] text-white'
                          : 'bg-white border-[#d6d9e2] hover:bg-[#f2f4f7] text-[#202225]'
                      }`}
                    >
                      Switch to {confirmationStyle === 'banner' ? 'Modal' : 'Top Banner'}
                    </button>
                    <button
                      type="button"
                      onClick={onPreviewBannerStyle}
                      className="px-3.5 h-[34px] rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[12px] font-bold transition-colors cursor-pointer"
                    >
                      Preview Banner
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tabId === 'tiktok' && (
              <div className="space-y-4">
                {/* Lock / Unlock Header Card */}
                <div
                  className={`rounded-[12px] border p-4 flex items-center justify-between gap-3 flex-wrap ${
                    tiktokLocked
                      ? isDark
                        ? 'bg-[#2A1F14] border-[#F59E0B]/40'
                        : 'bg-[#FFFBEB] border-[#FDE68A]'
                      : isDark
                        ? 'bg-[#141821] border-[#262B38]'
                        : 'bg-[#f8f9fb] border-[#e6e7ec]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold flex items-center gap-2">
                      {tiktokLocked ? (
                        <Lock className="w-[15px] h-[15px] text-[#F59E0B]" />
                      ) : (
                        <Unlock className="w-[15px] h-[15px] text-[#2558FF]" />
                      )}
                      <span>{tiktokLocked ? 'Overlays Locked' : 'Overlays Unlocked'}</span>
                    </div>
                    <p
                      className={`text-[12px] mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      {tiktokLocked
                        ? 'Dragging and resizing are disabled until you unlock.'
                        : 'Close Settings to drag and resize items on screen.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !tiktokLocked;
                      onToggleTiktokLocked(next);
                      onShowToast(
                        next
                          ? 'TikTok overlays locked.'
                          : 'TikTok overlays unlocked — drag or resize freely.'
                      );
                    }}
                    className={`px-4 h-[36px] rounded-[9px] text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                      tiktokLocked
                        ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                        : 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white'
                    }`}
                  >
                    {tiktokLocked ? (
                      <>
                        <Unlock className="w-[14px] h-[14px]" />
                        <span>Unlock</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-[14px] h-[14px]" />
                        <span>Lock</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Add Text / Image Controls */}
                <div
                  className={`rounded-[12px] border p-4 space-y-3 ${
                    isDark ? 'bg-[#141821] border-[#262B38]' : 'bg-[#f8f9fb] border-[#e6e7ec]'
                  }`}
                >
                  <div
                    className={`text-[11px] font-bold tracking-[0.06em] uppercase ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    ADD OVERLAY
                  </div>

                  <input
                    type="text"
                    value={draftTiktokText}
                    onChange={(e) => setDraftTiktokText(e.target.value)}
                    placeholder="Type text for TikTok overlay..."
                    className={`w-full h-[38px] rounded-[9px] border px-3 text-[13px] focus:outline-none focus:border-[#2558FF] ${
                      isDark
                        ? 'bg-[#171B24] border-[#2A3142] text-white placeholder-[#6B7280]'
                        : 'bg-white border-[#d6d9e2] text-[#202225] placeholder-[#8e9297]'
                    }`}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const txt = draftTiktokText.trim() || 'POV: Sending Robux';
                        onAddTiktokItem('outlined-text', { text: txt });
                        setDraftTiktokText('');
                        onShowToast('Added outlined text — close Settings to drag or resize.');
                      }}
                      className={`h-[44px] rounded-[10px] border px-3 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#1D2330] border-[#2E364A] hover:bg-[#252D3E]'
                          : 'bg-[#E9ECF2] border-[#D4D8E1] hover:bg-[#DCE0E8]'
                      }`}
                    >
                      <span
                        style={{
                          WebkitTextStroke: '3px #000000',
                          paintOrder: 'stroke fill',
                        }}
                        className="text-[14px] font-extrabold text-white"
                      >
                        Aa
                      </span>
                      <span className="text-[12.5px] font-bold">White Outline Text</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const txt = draftTiktokText.trim() || 'Watch till the end!';
                        onAddTiktokItem('box-text', { text: txt });
                        setDraftTiktokText('');
                        onShowToast('Added black box text — close Settings to drag or resize.');
                      }}
                      className={`h-[44px] rounded-[10px] border px-3 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#1D2330] border-[#2E364A] hover:bg-[#252D3E]'
                          : 'bg-white border-[#d6d9e2] hover:bg-[#f2f4f7]'
                      }`}
                    >
                      <span className="px-2 py-0.5 rounded-[5px] bg-black/65 text-white text-[12px] font-bold">
                        Aa
                      </span>
                      <span className="text-[12.5px] font-bold">Black Box Text</span>
                    </button>
                  </div>

                  <input
                    ref={tiktokFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onAddTiktokItem('image', { imageUrl: reader.result });
                          onShowToast('Image added — close Settings to drag or resize.');
                        }
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => tiktokFileInputRef.current?.click()}
                    className={`w-full h-[40px] rounded-[10px] border border-dashed flex items-center justify-center gap-2 text-[13px] font-bold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#171B24] border-[#3B4459] hover:bg-[#1E2431] text-white'
                        : 'bg-white border-[#c2c7d1] hover:bg-[#f2f4f7] text-[#202225]'
                    }`}
                  >
                    <ImageIcon className="w-[16px] h-[16px]" />
                    <span>Upload Image</span>
                  </button>
                </div>

                {/* Active Layers */}
                <div
                  className={`rounded-[12px] border p-4 space-y-3 ${
                    isDark ? 'bg-[#141821] border-[#262B38]' : 'bg-[#f8f9fb] border-[#e6e7ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`text-[11px] font-bold tracking-[0.06em] uppercase ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      ACTIVE ITEMS ({tiktokItems.length})
                    </div>
                    {tiktokItems.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearTiktokItems}
                        className="text-[11.5px] font-bold text-[#EF4444] hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {tiktokItems.length === 0 ? (
                    <p
                      className={`text-[12.5px] py-2 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      No TikTok overlays added yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {tiktokItems.map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-[10px] border p-3 space-y-2 ${
                            isDark
                              ? 'bg-[#171B24] border-[#2A3142]'
                              : 'bg-white border-[#e2e4ea]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-bold truncate">
                              {item.type === 'outlined-text'
                                ? 'White Outline Text'
                                : item.type === 'box-text'
                                  ? 'Black Box Text'
                                  : 'Uploaded Image'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveTiktokItem(item.id)}
                              aria-label="Delete item"
                              className="p-1 rounded-[6px] text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-[14px] h-[14px]" />
                            </button>
                          </div>

                          {item.type !== 'image' && (
                            <input
                              type="text"
                              value={item.text ?? ''}
                              onChange={(e) =>
                                onUpdateTiktokItem(item.id, { text: e.target.value })
                              }
                              aria-label="Edit overlay text"
                              className={`w-full h-[32px] rounded-[7px] border px-2.5 text-[12.5px] focus:outline-none focus:border-[#2558FF] ${
                                isDark
                                  ? 'bg-[#11151E] border-[#2A3142] text-white'
                                  : 'bg-[#f8f9fb] border-[#d6d9e2] text-[#202225]'
                              }`}
                            />
                          )}

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`text-[11.5px] font-semibold shrink-0 ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              Size
                            </span>
                            <input
                              type="range"
                              disabled={tiktokLocked}
                              min={item.type === 'image' ? 48 : item.type === 'box-text' ? 120 : 14}
                              max={item.type === 'image' ? 720 : item.type === 'box-text' ? 560 : 110}
                              value={item.type === 'outlined-text' ? item.fontSize : item.width}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (item.type === 'outlined-text') {
                                  onUpdateTiktokItem(item.id, { fontSize: val });
                                } else if (item.type === 'box-text') {
                                  const ratio = val / Math.max(120, item.width);
                                  const nextFont = Math.max(
                                    12,
                                    Math.min(56, Math.round(item.fontSize * ratio))
                                  );
                                  onUpdateTiktokItem(item.id, { width: val, fontSize: nextFont });
                                } else {
                                  onUpdateTiktokItem(item.id, { width: val });
                                }
                              }}
                              className="flex-1 accent-[#2558FF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                            />
                            <span className="text-[11.5px] font-bold tabular-nums w-[38px] text-right">
                              {item.type === 'outlined-text' ? `${item.fontSize}px` : `${item.width}px`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tabId === 'gift-card' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-[16px] font-bold tracking-[-0.01em]">Gift Card</h3>
                  <p
                    className={`text-[12.5px] mt-0.5 ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    Create custom Robux gift card codes or generate random ones in{' '}
                    <span className="font-mono font-semibold">0000-0000-0000</span> format. Letters,
                    numbers, and hyphens (-) only.
                  </p>
                </div>

                {/* Create Gift Card Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleaned = sanitizeGiftCardCode(draftGiftCardCode).trim();
                    const alnumCount = cleaned.replace(/-/g, '').length;
                    if (!cleaned || alnumCount === 0) {
                      setGiftCardError('Enter a code using letters, numbers, and hyphens (-).');
                      return;
                    }
                    const parsedAmount = Math.floor(Number(draftGiftCardAmount));
                    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
                      setGiftCardError('Enter a valid Robux amount greater than 0.');
                      return;
                    }
                    const result = onCreateGiftCard(cleaned, parsedAmount);
                    if (!result.ok) {
                      setGiftCardError(result.error ?? 'Could not create gift card code.');
                      return;
                    }
                    setGiftCardError(null);
                    setDraftGiftCardCode('');
                    onShowToast(`Created gift card ${cleaned} (${parsedAmount.toLocaleString()} R$).`);
                  }}
                  className={`rounded-[12px] border p-4 space-y-3.5 ${
                    isDark ? 'bg-[#11151E] border-[#242936]' : 'bg-[#f8f9fb] border-[#e4e6ec]'
                  }`}
                >
                  <div>
                    <label
                      htmlFor="admin-gift-card-code-input"
                      className={`block text-[12px] font-semibold mb-1.5 ${
                        isDark ? 'text-[#D1D5DB]' : 'text-[#374151]'
                      }`}
                    >
                      Gift Card Code
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="admin-gift-card-code-input"
                        type="text"
                        value={draftGiftCardCode}
                        onChange={(e) => {
                          setDraftGiftCardCode(sanitizeGiftCardCode(e.target.value));
                          if (giftCardError) setGiftCardError(null);
                        }}
                        placeholder="0000-0000-0000"
                        maxLength={32}
                        spellCheck={false}
                        autoComplete="off"
                        autoCapitalize="characters"
                        className={`flex-1 h-[38px] rounded-[8px] border px-3 text-[13.5px] font-mono tracking-[0.06em] focus:outline-none focus:border-[#2558FF] ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142] text-white placeholder-[#6B7280]'
                            : 'bg-white border-[#d6d9e2] text-[#202225] placeholder-[#9CA3AF]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setDraftGiftCardCode(generateRandomGiftCardCode());
                          if (giftCardError) setGiftCardError(null);
                        }}
                        className={`h-[38px] px-3.5 rounded-[8px] border text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142] text-[#93C5FD] hover:bg-[#1E2534]'
                            : 'bg-white border-[#d6d9e2] text-[#2558FF] hover:bg-[#EFF4FF]'
                        }`}
                      >
                        <Shuffle className="w-[14px] h-[14px]" />
                        Random
                      </button>
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        isDark ? 'text-[#6B7280]' : 'text-[#8C919B]'
                      }`}
                    >
                      Only letters (A–Z), numbers (0–9), and hyphens (-) are allowed.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-gift-card-amount-input"
                      className={`block text-[12px] font-semibold mb-1.5 ${
                        isDark ? 'text-[#D1D5DB]' : 'text-[#374151]'
                      }`}
                    >
                      Robux Amount
                    </label>
                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                          isDark ? 'text-[#D1D5DB]' : 'text-[#202225]'
                        }`}
                      >
                        <RobuxCoinIcon className="w-[15px] h-[15px]" />
                      </span>
                      <input
                        id="admin-gift-card-amount-input"
                        type="number"
                        min={1}
                        max={100000000}
                        step={1}
                        value={draftGiftCardAmount}
                        onChange={(e) => {
                          setDraftGiftCardAmount(e.target.value);
                          if (giftCardError) setGiftCardError(null);
                        }}
                        placeholder="1000"
                        className={`w-full h-[38px] rounded-[8px] border pl-9 pr-3 text-[13.5px] font-semibold tabular-nums focus:outline-none focus:border-[#2558FF] ${
                          isDark
                            ? 'bg-[#171B24] border-[#2A3142] text-white placeholder-[#6B7280]'
                            : 'bg-white border-[#d6d9e2] text-[#202225] placeholder-[#9CA3AF]'
                        }`}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {GIFT_CARD_AMOUNT_PRESETS.map((preset) => {
                        const isSelected = Number(draftGiftCardAmount) === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setDraftGiftCardAmount(String(preset));
                              if (giftCardError) setGiftCardError(null);
                            }}
                            className={`h-[26px] px-2.5 rounded-[6px] border text-[11.5px] font-bold tabular-nums transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#2558FF] border-[#2558FF] text-white'
                                : isDark
                                  ? 'bg-[#171B24] border-[#2A3142] text-[#D1D5DB] hover:bg-[#1E2534]'
                                  : 'bg-white border-[#d6d9e2] text-[#374151] hover:bg-[#f1f3f7]'
                            }`}
                          >
                            {preset.toLocaleString()}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {giftCardError && (
                    <p
                      role="alert"
                      className="text-[12px] font-semibold text-[#EF4444]"
                    >
                      {giftCardError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-[38px] rounded-[8px] bg-[#2558FF] hover:bg-[#1D48E0] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-[15px] h-[15px]" />
                    Create Gift Card
                  </button>
                </form>

                {/* Active Created Gift Card Codes */}
                <div
                  className={`rounded-[12px] border p-4 space-y-3 ${
                    isDark ? 'bg-[#11151E] border-[#242936]' : 'bg-[#f8f9fb] border-[#e4e6ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[13.5px] font-bold">
                      Active Gift Cards ({giftCardCodes.length})
                    </h4>
                    {giftCardCodes.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearGiftCards}
                        className="text-[11.5px] font-semibold text-[#EF4444] hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {giftCardCodes.length === 0 ? (
                    <p
                      className={`text-[12px] py-3 text-center ${
                        isDark ? 'text-[#6B7280]' : 'text-[#8C919B]'
                      }`}
                    >
                      No gift card codes created yet. Create one above and redeem it on the Redeem
                      Roblox Codes page.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {giftCardCodes.map((card) => {
                        const copied = copiedGiftCardId === card.id;
                        return (
                          <div
                            key={card.id}
                            className={`rounded-[10px] border px-3 py-2.5 flex items-center justify-between gap-2 ${
                              isDark
                                ? 'bg-[#171B24] border-[#2A3142]'
                                : 'bg-white border-[#e2e4ea]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[13px] font-mono font-bold tracking-[0.05em] truncate">
                                {card.code}
                              </div>
                              <div
                                className={`mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold tabular-nums ${
                                  isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                }`}
                              >
                                <RobuxCoinIcon className="w-[12px] h-[12px] shrink-0" />
                                <span>{card.amount.toLocaleString()} Robux</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (navigator.clipboard && navigator.clipboard.writeText) {
                                    navigator.clipboard.writeText(card.code).catch(() => {});
                                  }
                                  setCopiedGiftCardId(card.id);
                                  onShowToast(`Copied ${card.code}`);
                                  window.setTimeout(() => {
                                    setCopiedGiftCardId((prev) => (prev === card.id ? null : prev));
                                  }, 1600);
                                }}
                                aria-label={`Copy ${card.code}`}
                                className={`h-[30px] px-2.5 rounded-[7px] border text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                  copied
                                    ? 'bg-[#00B06F]/15 border-[#00B06F]/40 text-[#00B06F]'
                                    : isDark
                                      ? 'bg-[#11151E] border-[#2A3142] text-[#D1D5DB] hover:bg-[#1E2534]'
                                      : 'bg-[#f8f9fb] border-[#d6d9e2] text-[#374151] hover:bg-[#eef0f4]'
                                }`}
                              >
                                {copied ? (
                                  <>
                                    <Check className="w-[13px] h-[13px]" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-[13px] h-[13px]" />
                                    Copy
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteGiftCard(card.id)}
                                aria-label={`Delete ${card.code}`}
                                className="p-1.5 rounded-[7px] text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-[14px] h-[14px]" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
    </div>
  );

  return (
    <AnimatePresence>
      {open && adminPanelMode === 'breakup' && (
        <div
          key="admin-panel-breakup-layer"
          className="fixed inset-0 z-[58] pointer-events-none"
          role="dialog"
          aria-label="Admin Panel Breakup Windows"
        >
          {/* Individual Tiny Draggable Floating Tab Windows */}
          {ADMIN_TABS.map((tab) => {
            if (!openMiniTabs[tab.id]) return null;
            const Icon = tab.icon;
            const pos = miniPositions[tab.id] ?? { x: 40, y: 60 };
            const zIndex = 60 + Math.max(0, miniZOrder.indexOf(tab.id));

            return (
              <div
                key={tab.id}
                onMouseDown={() => bringMiniToFront(tab.id)}
                style={{
                  left: pos.x,
                  top: pos.y,
                  width: MINI_WIN_WIDTH,
                  height: MINI_WIN_HEIGHT,
                  zIndex,
                }}
                className={`fixed rounded-[12px] border shadow-[0_14px_34px_rgba(0,0,0,0.28)] flex flex-col overflow-hidden pointer-events-auto ${
                  isDark
                    ? 'bg-[#11141B] border-[#2D3548] text-[#F3F4F6]'
                    : 'bg-white border-[#d6d9e2] text-[#202225]'
                }`}
              >
                {/* Draggable Mini Title Bar */}
                <div
                  onPointerDown={(e) => startDragMiniWindow(e, tab.id)}
                  className={`h-[34px] px-2.5 border-b flex items-center justify-between gap-1.5 shrink-0 cursor-grab active:cursor-grabbing select-none ${
                    isDark
                      ? 'bg-[#171B24] border-[#242936]'
                      : 'bg-[#f6f7f9] border-[#e4e6ec]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GripHorizontal
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isDark ? 'text-[#6B7280]' : 'text-[#9CA3AF]'
                      }`}
                    />
                    <Icon className="w-3.5 h-3.5 text-[#2558FF] shrink-0" strokeWidth={2.1} />
                    <span className="text-[12px] font-bold truncate">{tab.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMiniTab(tab.id)}
                    aria-label={`Close ${tab.label} mini window`}
                    className={`p-1 rounded-[6px] transition-colors cursor-pointer shrink-0 ${
                      isDark
                        ? 'text-[#9CA3AF] hover:bg-[#242B3A] hover:text-white'
                        : 'text-[#606266] hover:bg-[#e5e7ec] hover:text-[#202225]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Tiny 2D Scrollable Body (scroll down/up + left/right) */}
                <div className="flex-1 overflow-auto mini-window-scroll p-3">
                  <div className="w-[540px] pb-3">{renderTabContent(tab.id)}</div>
                </div>
              </div>
            );
          })}

          {/* Bottom Floating Dock to Open/Close Any Mini Window or Return to Normal Mode */}
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[95] pointer-events-auto max-w-[calc(100vw-20px)]">
            <div
              className={`rounded-[14px] border px-2.5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.28)] flex items-center gap-1.5 overflow-x-auto ${
                isDark
                  ? 'bg-[#141821]/95 border-[#2C3448] text-[#F3F4F6]'
                  : 'bg-white/95 border-[#dcdfe8] text-[#202225]'
              } backdrop-blur-md`}
            >
              {ADMIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const isWinOpen = openMiniTabs[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => toggleMiniTab(tab.id)}
                    title={isWinOpen ? `Close ${tab.label}` : `Open ${tab.label}`}
                    className={`px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                      isWinOpen
                        ? 'bg-[#2558FF] text-white shadow-xs'
                        : isDark
                          ? 'bg-[#1D2330] text-[#9CA3AF] hover:text-white'
                          : 'bg-[#f1f3f6] text-[#606266] hover:text-[#202225]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>{tab.shortLabel}</span>
                  </button>
                );
              })}

              <div
                className={`w-[1px] h-5 mx-1 shrink-0 ${
                  isDark ? 'bg-[#2A3142]' : 'bg-[#e2e4ea]'
                }`}
              />

              <button
                type="button"
                onClick={() => handleSwitchAdminPanelMode('normal')}
                className={`px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isDark
                    ? 'bg-[#22293A] hover:bg-[#2C354B] text-white'
                    : 'bg-[#eceef2] hover:bg-[#e0e3e9] text-[#202225]'
                }`}
              >
                Normal Mode
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Panel Breakup"
                className={`p-1.5 rounded-[8px] transition-colors cursor-pointer shrink-0 ${
                  isDark
                    ? 'text-[#9CA3AF] hover:bg-[#242B3A] hover:text-white'
                    : 'text-[#606266] hover:bg-[#f0f1f4] hover:text-[#202225]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {open && adminPanelMode === 'normal' && (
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
            className={`w-full max-w-[920px] rounded-[16px] border shadow-2xl flex flex-col overflow-hidden ${
              uiDesignMode === 'mali' ? 'rblx-mali-modal' : ''
            } ${
              deviceMode === 'mobile' ? 'h-[92%]' : 'h-[610px] max-h-[90vh]'
            } ${
              isDark
                ? 'bg-[#11141B] border-[#262B38] text-[#F3F4F6]'
                : 'bg-white border-[#e2e4ea] text-[#202225]'
            }`}
          >
        {/* Top Modal Header */}
        <div
          className={`border-b flex items-center justify-between shrink-0 ${
            deviceMode === 'mobile' ? 'px-3.5 py-2.5' : 'px-5 py-3.5'
          } ${
            isDark ? 'border-[#242936] bg-[#141821]' : 'border-[#e6e7ec] bg-white'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <RobloxPlusHexIcon
              className={`w-[22px] h-[22px] shrink-0 ${isDark ? 'brightness-0 invert' : ''}`}
            />
            <div className="min-w-0">
              <div className="text-[16px] font-bold leading-tight">Settings</div>
              {deviceMode !== 'mobile' && (
                <div className={`text-[12px] truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                  Profile, pricing, friends &amp; license security
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {deviceMode !== 'mobile' && (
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
            )}

            <span className="inline-flex items-center bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[11.5px] font-semibold px-2.5 py-1 rounded-full tabular-nums">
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
        <div
          className={`flex flex-1 min-h-0 overflow-hidden ${
            deviceMode === 'mobile' ? 'flex-col' : 'flex-col sm:flex-row'
          }`}
        >
          {/* Left Navigation Column */}
          <aside
            className={`w-[216px] shrink-0 border-r p-3 space-y-1 overflow-y-auto ${
              deviceMode === 'mobile' ? 'hidden' : 'hidden sm:block'
            } ${
              isDark ? 'border-[#242936] bg-[#0E1117]' : 'border-[#e6e7ec] bg-[#fafafb]'
            }`}
          >
            {ADMIN_TABS.map((item) => {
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
                  {item.id === 'friends' && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : isDark
                            ? 'bg-[#262C3A] text-[#D1D5DB]'
                            : 'bg-[#e6e7ec] text-[#606266]'
                      }`}
                    >
                      {friends.length}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Mobile Tab Bar */}
          <div
            className={`border-b px-3 py-2 items-center gap-1.5 overflow-x-auto shrink-0 ${
              deviceMode === 'mobile' ? 'flex' : 'flex sm:hidden'
            } ${
              isDark ? 'border-[#242936] bg-[#0E1117]' : 'border-[#e6e7ec] bg-[#fafafb]'
            }`}
          >
            {ADMIN_TABS.map((t) => (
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
                {t.id === 'friends' ? `Friends (${friends.length})` : t.shortLabel}
              </button>
            ))}
          </div>

          {/* Right Pane Content */}
          <div className={`flex-1 overflow-y-auto ${deviceMode === 'mobile' ? 'p-4' : 'p-6'}`}>
            {renderTabContent(activeTab)}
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
