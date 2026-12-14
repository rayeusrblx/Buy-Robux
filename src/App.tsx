import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Check, Monitor, Smartphone, Tablet, Terminal, X } from 'lucide-react';
import { SearchCategory, TopNavBar, TopTab, GearMenuAction, RobuxMenuAction } from './components/TopNavBar';
import { LeftSidebar, SidebarNavId } from './components/LeftSidebar';
import { MembershipCard } from './components/MembershipCard';
import { HeroWireframeMesh, RobloxPlusHexIcon, RobloxTiltLogo } from './components/RobloxIcons';
import {
  BuyRobuxPackageModal,
  ChatDrawer,
  CheckoutModal,
  FriendRequestsModal,
  InfoModal,
  InfoModalMode,
} from './components/ModalsAndDrawers';
import { SendRobuxModal } from './components/SendRobuxModal';
import {
  AdminFriend,
  AdminPanelModal,
  AdminPanelMode,
  ConfirmationStyle,
  formatRobuxDisplay,
} from './components/AdminPanelModal';
import { RobuxPackagesAndFaq, RobloxFooter } from './components/RobuxPackagesAndFaq';
import { OnboardingTour, TourStep } from './components/OnboardingTour';
import { AccessKeyItem, KeyAccessGate } from './components/KeyAccessGate';
import { FakeDeleteScreen } from './components/FakeDeleteScreen';
import { MarketplaceItem, MarketplaceView } from './components/MarketplaceView';
import { GiftItemModal } from './components/GiftItemModal';
import { CreateHubView } from './components/CreateHubView';
import { PeopleSearchView, RealRobloxPerson } from './components/PeopleSearchView';
import { TransactionsView } from './components/TransactionsView';
import {
  BuyRobuxUiStyle,
  ConfirmationTickColor,
  DevicePreviewMode,
  FeaturedBundleId,
  GiftButtonColor,
  PageBgTheme,
  SidebarProfileStyle,
  UiDesignMode,
} from './data/themes';
import {
  ChatThread,
  FriendRequest,
  INITIAL_CHAT_THREADS,
  INITIAL_FRIEND_REQUESTS,
  MEMBERSHIP_PLANS,
  MembershipPlan,
  RobuxPackage,
} from './data/plans';

interface RobloxLookupResponse {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

const INITIAL_ADMIN_FRIENDS: AdminFriend[] = [
  {
    id: 'f-stickmasterluke',
    displayName: 'Stickmasterluke',
    username: 'Stickmasterluke',
    avatarColor: '#DCE8DF',
  },
  {
    id: 'f-flamingo',
    displayName: 'Flamingo',
    username: 'mrflimflam',
    avatarColor: '#FDE8D8',
  },
];

const AVATAR_COLORS = ['#DCE8DF', '#FDE8D8', '#E0E7FF', '#FCE7F3', '#FEF3C7'];

async function lookupRobloxUser(query: string): Promise<RobloxLookupResponse | null> {
  const clean = query.replace(/^@/, '').trim();
  if (!clean) return null;
  const resp = await fetch(`/api/roblox/user?query=${encodeURIComponent(clean)}`);
  if (!resp.ok) {
    const errBody = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Roblox user "${clean}" not found.`);
  }
  return (await resp.json()) as RobloxLookupResponse;
}

export default function App() {
  const [activeTopTab, setActiveTopTab] = useState<TopTab>('Robux');
  const [activeSidebarNav, setActiveSidebarNav] = useState<SidebarNavId>('roblox-plus');
  const [robuxBalance, setRobuxBalance] = useState<number>(0);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [carouselOffset, setCarouselOffset] = useState<number>(0);

  // Admin Panel Account & Appearance State
  const [displayName, setDisplayName] = useState<string>('flanguh');
  const [username, setUsername] = useState<string>('rayeusrblx');
  const [avatarUrl, setAvatarUrl] = useState<string>('/assets/ui/flanguh-pfp.png');
  const [verifiedBadge, setVerifiedBadge] = useState<boolean>(true);
  const [robloxPlusBadge, setRobloxPlusBadge] = useState<boolean>(true);
  const [colorTheme, setColorTheme] = useState<'light' | 'dark'>('light');
  const [pageBgTheme, setPageBgTheme] = useState<PageBgTheme>('white');
  const [sidebarProfileStyle, setSidebarProfileStyle] = useState<SidebarProfileStyle>('compact');
  const [tickColor, setTickColor] = useState<ConfirmationTickColor>('black');
  const [giftButtonColor, setGiftButtonColor] = useState<GiftButtonColor>('green');
  const [compactBalance, setCompactBalance] = useState<boolean>(false);
  const [adminFriends, setAdminFriends] = useState<AdminFriend[]>(INITIAL_ADMIN_FRIENDS);
  const [pendingFriendRequests, setPendingFriendRequests] = useState<AdminFriend[]>([]);

  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(INITIAL_FRIEND_REQUESTS);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);

  const [checkoutPlan, setCheckoutPlan] = useState<MembershipPlan | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<RobuxPackage | null>(null);
  const [sendRobuxOpen, setSendRobuxOpen] = useState<boolean>(false);
  const [sendRobuxRecipient, setSendRobuxRecipient] = useState<AdminFriend | null>(null);
  const [friendsModalOpen, setFriendsModalOpen] = useState<boolean>(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);
  const [giftItemTarget, setGiftItemTarget] = useState<MarketplaceItem | null>(null);
  const [infoModalMode, setInfoModalMode] = useState<InfoModalMode>(null);
  const [gearMenuOpen, setGearMenuOpen] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<TourStep>(1);
  const [tutorialNotification, setTutorialNotification] = useState<boolean>(false);
  const [confirmationStyle, setConfirmationStyle] = useState<ConfirmationStyle>('modal');
  const [adminPanelMode, setAdminPanelMode] = useState<AdminPanelMode>('normal');
  const [buyRobuxUiStyle, setBuyRobuxUiStyle] = useState<BuyRobuxUiStyle>('classic');
  const [peopleSearchQuery, setPeopleSearchQuery] = useState<string | null>(null);
  const [transactionsViewOpen, setTransactionsViewOpen] = useState<boolean>(false);
  const [incomingRobux, setIncomingRobux] = useState<number>(0);
  const [outgoingRobux, setOutgoingRobux] = useState<number>(0);
  const [featuredBundle, setFeaturedBundle] = useState<FeaturedBundleId>('korblox-deathspeaker');
  const [sentBannerAmount, setSentBannerAmount] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<DevicePreviewMode>('pc');
  const [uiDesignMode, setUiDesignMode] = useState<UiDesignMode>('normal');
  const [bundleGiftingEnabled, setBundleGiftingEnabled] = useState<boolean>(true);
  const [persistItemOwned, setPersistItemOwned] = useState<boolean>(true);
  const [ownedMarketplaceIds, setOwnedMarketplaceIds] = useState<string[]>([]);
  const [marketplaceCartIds, setMarketplaceCartIds] = useState<string[]>([]);
  const [marketplacePurchasedVisible, setMarketplacePurchasedVisible] = useState<boolean>(false);
  const purchasedToastTimerRef = React.useRef<number | null>(null);
  const unlockIntroVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const prevWebsiteUnlockedRef = React.useRef<boolean>(false);

  // Website Access Key Gate state (synced globally via backend / Worker KV)
  const [accessKeys, setAccessKeys] = useState<AccessKeyItem[]>([]);
  const [unlockedAccessKey, setUnlockedAccessKey] = useState<AccessKeyItem | null>(null);
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  // Global Fake Delete maintenance mode & in-memory admin session state
  const [fakeDeleted, setFakeDeleted] = useState<boolean>(false);
  const [siteStatusChecked, setSiteStatusChecked] = useState<boolean>(false);
  const [adminAuthConfigured, setAdminAuthConfigured] = useState<boolean>(true);
  const [storagePersistent, setStoragePersistent] = useState<boolean>(true);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const activeAccessKey =
    (unlockedAccessKey
      ? accessKeys.find((k) => k.id === unlockedAccessKey.id) ?? unlockedAccessKey
      : null);
  const isWebsiteUnlocked = activeAccessKey !== null;

  const isDark = colorTheme === 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-page-bg', isDark ? 'white' : pageBgTheme);
  }, [isDark, pageBgTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-mode', uiDesignMode);
  }, [uiDesignMode]);

  useEffect(() => {
    if (!persistItemOwned && activeTopTab !== 'Marketplace') {
      setOwnedMarketplaceIds([]);
    }
  }, [persistItemOwned, activeTopTab]);

  useEffect(() => {
    return () => {
      if (purchasedToastTimerRef.current !== null) {
        window.clearTimeout(purchasedToastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const wasUnlocked = prevWebsiteUnlockedRef.current;
    prevWebsiteUnlockedRef.current = isWebsiteUnlocked;
    const video = unlockIntroVideoRef.current;
    if (!video) return;

    if (!isWebsiteUnlocked) {
      if (wasUnlocked) {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }
      return;
    }

    if (wasUnlocked) return;

    let cancelled = false;
    let removeRetryListeners: (() => void) | null = null;

    const attemptPlay = () => {
      if (cancelled) return;
      try {
        video.muted = false;
        video.volume = 1;
        video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (cancelled || removeRetryListeners) return;
          const retryOnGesture = () => {
            if (cancelled) return;
            try {
              video.muted = false;
              video.volume = 1;
              video.currentTime = 0;
            } catch {
              // Ignore seek errors
            }
            void video.play().catch(() => {});
            removeRetryListeners?.();
            removeRetryListeners = null;
          };
          window.addEventListener('pointerdown', retryOnGesture, { once: true });
          window.addEventListener('keydown', retryOnGesture, { once: true });
          removeRetryListeners = () => {
            window.removeEventListener('pointerdown', retryOnGesture);
            window.removeEventListener('keydown', retryOnGesture);
          };
        });
      }
    };

    attemptPlay();
    return () => {
      cancelled = true;
      removeRetryListeners?.();
    };
  }, [isWebsiteUnlocked]);

  const triggerMarketplacePurchasedBanner = () => {
    setMarketplacePurchasedVisible(true);
    if (purchasedToastTimerRef.current !== null) {
      window.clearTimeout(purchasedToastTimerRef.current);
    }
    purchasedToastTimerRef.current = window.setTimeout(() => {
      setMarketplacePurchasedVisible(false);
      purchasedToastTimerRef.current = null;
    }, 3000);
  };

  // Enforce active key expiration locally every second
  useEffect(() => {
    if (!unlockedAccessKey) return;
    const checkExpiration = () => {
      if (unlockedAccessKey.expiresAt !== null && unlockedAccessKey.expiresAt <= Date.now()) {
        setUnlockedAccessKey(null);
        setAdminPanelOpen(false);
        setSendRobuxOpen(false);
        setLockNotice('Your access key has expired. Enter or create a new key.');
      }
    };
    checkExpiration();
    const id = window.setInterval(checkExpiration, 1000);
    return () => window.clearInterval(id);
  }, [unlockedAccessKey]);

  // Periodically check active key validity on the server (detects remote deletion/revocation)
  useEffect(() => {
    if (!unlockedAccessKey) return;
    let cancelled = false;
    const keyId = unlockedAccessKey.id;

    const checkRemoteKey = async () => {
      try {
        const resp = await fetch(`/api/keys/status/${encodeURIComponent(keyId)}`, {
          cache: 'no-store',
        });
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          active?: boolean;
          reason?: 'deleted' | 'expired';
        };
        if (cancelled) return;
        if (data.active === false) {
          setUnlockedAccessKey(null);
          setAdminPanelOpen(false);
          setSendRobuxOpen(false);
          setLockNotice(
            data.reason === 'expired'
              ? 'Your access key has expired. Enter or create a new key.'
              : 'Your active access key was deleted.'
          );
        }
      } catch {
        // Ignore transient network errors during background key verification
      }
    };

    const intervalId = window.setInterval(() => void checkRemoteKey(), 15000);
    const onFocus = () => void checkRemoteKey();
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [unlockedAccessKey?.id]);

  // Poll global maintenance status & auth configuration across devices
  useEffect(() => {
    let cancelled = false;
    const fetchSiteStatus = async () => {
      try {
        const resp = await fetch('/api/site-status', { cache: 'no-store' });
        if (!resp.ok) {
          if (!cancelled) setSiteStatusChecked(true);
          return;
        }
        const data = (await resp.json()) as {
          fakeDeleted?: boolean;
          authConfigured?: boolean;
          persistent?: boolean;
        };
        if (cancelled) return;
        setFakeDeleted(Boolean(data.fakeDeleted));
        if (typeof data.authConfigured === 'boolean') {
          setAdminAuthConfigured(data.authConfigured);
        }
        if (typeof data.persistent === 'boolean') {
          setStoragePersistent(data.persistent);
        }
        setSiteStatusChecked(true);
      } catch {
        if (!cancelled) setSiteStatusChecked(true);
      }
    };

    void fetchSiteStatus();
    const intervalId = window.setInterval(() => void fetchSiteStatus(), 5000);
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void fetchSiteStatus();
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, []);

  // Load admin access keys when authenticated in memory
  useEffect(() => {
    if (!adminToken) {
      setAccessKeys([]);
      return;
    }
    let cancelled = false;

    const loadAdminKeys = async () => {
      try {
        const resp = await fetch('/api/keys', {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (resp.status === 401) {
          if (!cancelled) {
            setAdminToken(null);
            setAccessKeys([]);
          }
          return;
        }
        if (!resp.ok) return;
        const data = (await resp.json()) as {
          items?: AccessKeyItem[];
          persistent?: boolean;
        };
        if (cancelled) return;
        if (Array.isArray(data.items)) {
          setAccessKeys(data.items);
        }
        if (typeof data.persistent === 'boolean') {
          setStoragePersistent(data.persistent);
        }
      } catch {
        // Ignore transient fetch errors
      }
    };

    void loadAdminKeys();
    const intervalId = window.setInterval(() => void loadAdminKeys(), 10000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [adminToken]);

  const handleAdminClaim = async (passcode: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!resp.ok || !data.token) {
        if (resp.status === 409) {
          setAdminAuthConfigured(true);
        }
        return { ok: false, error: data.error || 'Could not set admin passcode.' };
      }
      setAdminAuthConfigured(true);
      setAdminToken(data.token);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach server to set passcode.' };
    }
  };

  const handleAdminLogin = async (passcode: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!resp.ok || !data.token) {
        if (resp.status === 409) {
          setAdminAuthConfigured(false);
        }
        return { ok: false, error: data.error || 'Incorrect admin passcode.' };
      }
      setAdminAuthConfigured(true);
      setAdminToken(data.token);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach server to verify passcode.' };
    }
  };

  const handleToggleFakeDelete = async (
    next: boolean
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      const resp = await fetch('/api/site-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ fakeDeleted: next }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        fakeDeleted?: boolean;
        error?: string;
      };
      if (resp.status === 401) {
        setAdminToken(null);
        return { ok: false, error: 'Admin session expired. Re-enter your passcode.' };
      }
      if (!resp.ok) {
        return { ok: false, error: data.error || 'Could not update site maintenance status.' };
      }
      setFakeDeleted(Boolean(data.fakeDeleted));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not update global maintenance status.' };
    }
  };

  const handleCornerRestore = async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    try {
      const resp = await fetch('/api/site-status/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heldMs: 5000 }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        fakeDeleted?: boolean;
        error?: string;
      };
      if (!resp.ok) {
        return { ok: false, error: data.error || 'Could not restore website.' };
      }
      setFakeDeleted(Boolean(data.fakeDeleted));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not reach server to restore website.' };
    }
  };

  // Hydrate initial friends' real Roblox headshots silently
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      INITIAL_ADMIN_FRIENDS.map(async (f) => {
        try {
          const data = await lookupRobloxUser(f.username);
          return data?.avatarUrl ? { username: f.username, avatarUrl: data.avatarUrl } : null;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (cancelled) return;
      setAdminFriends((prev) =>
        prev.map((friend) => {
          const match = results.find(
            (r) => r && r.username.toLowerCase() === friend.username.toLowerCase()
          );
          return match ? { ...friend, avatarUrl: match.avatarUrl } : friend;
        })
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = (_msg: string) => {
    // Unsolicited status toast banners removed per user request
  };

  const triggerSentBanner = (amount: number) => {
    setSentBannerAmount(amount);
    window.setTimeout(() => {
      setSentBannerAmount((prev) => (prev === amount ? null : prev));
    }, 4500);
  };

  const handleUnlockWithKey = async (
    rawKey: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const clean = rawKey.trim();
    if (!clean) {
      return { ok: false, error: 'Please enter an access key.' };
    }
    try {
      const resp = await fetch('/api/keys/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: clean }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: AccessKeyItem;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.item) {
        return {
          ok: false,
          error: data.error || 'Invalid access key. Try again or create one in Admin Panel.',
        };
      }
      setLockNotice(null);
      setUnlockedAccessKey(data.item);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Could not verify access key right now. Please try again.',
      };
    }
  };

  const handleCreateKey = async (
    keyValue: string,
    durationMs: number | null,
    durationLabel: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const clean = keyValue.trim();
    if (!clean) {
      return { ok: false, error: 'Key name cannot be empty.' };
    }
    if (!adminToken) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      const resp = await fetch('/api/keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ key: clean, durationMs, durationLabel }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: AccessKeyItem;
        error?: string;
      };
      if (resp.status === 401) {
        setAdminToken(null);
        return { ok: false, error: 'Admin session expired. Re-enter your passcode.' };
      }
      if (!resp.ok || !data.item) {
        return { ok: false, error: data.error || 'Could not save access key.' };
      }
      const created = data.item;
      setAccessKeys((prev) => [created, ...prev.filter((k) => k.id !== created.id)]);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Could not save access key. Please try again.',
      };
    }
  };

  const handleDeleteKey = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      const resp = await fetch(`/api/keys/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = (await resp.json().catch(() => ({}))) as { error?: string };
      if (resp.status === 401) {
        setAdminToken(null);
        return { ok: false, error: 'Admin session expired. Re-enter your passcode.' };
      }
      if (!resp.ok) {
        return { ok: false, error: data.error || 'Could not delete access key.' };
      }
      setAccessKeys((prev) => prev.filter((k) => k.id !== id));
      if (unlockedAccessKey?.id === id) {
        setUnlockedAccessKey(null);
        setAdminPanelOpen(false);
        setSendRobuxOpen(false);
        setLockNotice('Your active access key was deleted.');
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Could not delete access key.',
      };
    }
  };

  const maxOffset = Math.max(0, MEMBERSHIP_PLANS.length - 3);
  const visiblePlans = MEMBERSHIP_PLANS.slice(carouselOffset, carouselOffset + 3);

  const handleConfirmPlan = (plan: MembershipPlan) => {
    setActivePlanId(plan.id);
    setRobloxPlusBadge(true);
    if (plan.monthlyRobux > 0) {
      setRobuxBalance((prev) => prev + plan.monthlyRobux);
    }
    setCheckoutPlan(null);
  };

  const handleSendRobux = (_recipient: string, amount: number) => {
    if (amount > robuxBalance || amount <= 0) return;
    setRobuxBalance((prev) => prev - amount);
    setOutgoingRobux((prev) => prev + amount);
    if (confirmationStyle === 'banner') {
      triggerSentBanner(amount);
    }
  };

  const handleAcceptFriend = (id: string) => {
    const req = friendRequests.find((r) => r.id === id);
    setFriendRequests((prev) => prev.filter((r) => r.id !== id));
    if (req) {
      setAdminFriends((prev) => {
        if (prev.some((f) => f.username.toLowerCase() === req.username.toLowerCase())) return prev;
        return [
          ...prev,
          {
            id: `f-${req.id}`,
            displayName: req.displayName,
            username: req.username,
            avatarColor: req.avatarColor,
          },
        ];
      });
      showToast(`Added ${req.username} to your friends list.`);
    }
  };

  const handleDeclineFriend = (id: string) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSendChatMessage = (threadId: string, text: string) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [...t.messages, { id: `m-${Date.now()}`, sender: 'me', text, time }],
            }
          : t
      )
    );
  };

  const handleSelectSidebarNav = (id: SidebarNavId) => {
    setActiveSidebarNav(id);
    setPeopleSearchQuery(null);
    setTransactionsViewOpen(false);
    if (id === 'friends') {
      setFriendsModalOpen(true);
    } else if (id === 'roblox-plus') {
      setActiveTopTab('Robux');
    } else if (id === 'trade') {
      setSendRobuxRecipient(null);
      setSendRobuxOpen(true);
    } else {
      const labels: Record<SidebarNavId, string> = {
        home: 'Home',
        profile: `Profile (${displayName})`,
        'roblox-plus': 'Roblox Plus',
        messages: 'Messages',
        friends: 'Friends',
        avatar: 'Avatar Editor',
        inventory: 'Inventory',
        trade: 'Trade',
        communities: 'Communities',
        newsroom: 'Newsroom',
        'official-store': 'Official Store',
        'gift-cards': 'Buy Gift Cards',
      };
      showToast(`Opened ${labels[id]}`);
    }
  };

  const handleSearchAction = (
    action: 'plus' | 'plus-500' | 'plus-1000' | 'adopt-me' | 'send-robux'
  ) => {
    if (action === 'plus') setCheckoutPlan(MEMBERSHIP_PLANS[0]);
    if (action === 'plus-500') setCheckoutPlan(MEMBERSHIP_PLANS[1]);
    if (action === 'plus-1000') setCheckoutPlan(MEMBERSHIP_PLANS[2]);
    if (action === 'adopt-me') setInfoModalMode('adopt-me');
    if (action === 'send-robux') {
      setSendRobuxRecipient(null);
      setSendRobuxOpen(true);
    }
  };

  const handleSyncFromRoblox = async (query: string) => {
    try {
      const data = await lookupRobloxUser(query);
      if (!data) {
        showToast('Enter a valid Roblox username or User ID.');
        return;
      }
      setDisplayName(data.displayName);
      setUsername(data.username);
      setVerifiedBadge(data.hasVerifiedBadge);
      if (data.avatarUrl) {
        setAvatarUrl(data.avatarUrl);
      }
      showToast(`Synced ${data.displayName} (@${data.username}) from Roblox.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not sync Roblox profile.');
    }
  };

  const handleAddAdminFriend = async (usernameOrId: string) => {
    const clean = usernameOrId.replace(/^@/, '').trim();
    if (!clean) return;
    if (adminFriends.some((f) => f.username.toLowerCase() === clean.toLowerCase())) {
      showToast(`${clean} is already in your friends list.`);
      return;
    }

    try {
      const data = await lookupRobloxUser(clean);
      if (data) {
        if (adminFriends.some((f) => f.username.toLowerCase() === data.username.toLowerCase())) {
          showToast(`${data.username} is already in your friends list.`);
          return;
        }
        const resolvedFriend: AdminFriend = {
          id: `f-${data.id}`,
          displayName: data.displayName,
          username: data.username,
          avatarColor: AVATAR_COLORS[adminFriends.length % AVATAR_COLORS.length],
          avatarUrl: data.avatarUrl ?? undefined,
        };
        setAdminFriends((prev) => [...prev, resolvedFriend]);
        showToast(`Added ${data.displayName} (@${data.username}) to Friends.`);
        return;
      }
    } catch {
      // Fallback to local entry if user wasn't found via API
    }

    const isNumericId = /^\d+$/.test(clean);
    const resolvedName = isNumericId ? `Player_${clean.slice(-4)}` : clean;
    const fallbackFriend: AdminFriend = {
      id: `f-${Date.now()}`,
      displayName: resolvedName,
      username: clean,
      avatarColor: AVATAR_COLORS[adminFriends.length % AVATAR_COLORS.length],
    };
    setAdminFriends((prev) => [...prev, fallbackFriend]);
    showToast(`Added ${resolvedName} (@${clean}) to Friends.`);
  };

  const handleImportFriends = async () => {
    const presets: AdminFriend[] = [
      { id: 'f-builderman', displayName: 'Builderman', username: 'builderman', avatarColor: '#E0E7FF' },
      { id: 'f-shedletsky', displayName: 'Shedletsky', username: 'Shedletsky', avatarColor: '#FEF3C7' },
    ];
    const resolved = await Promise.all(
      presets.map(async (p) => {
        try {
          const data = await lookupRobloxUser(p.username);
          return data
            ? {
                ...p,
                displayName: data.displayName,
                username: data.username,
                avatarUrl: data.avatarUrl ?? undefined,
              }
            : p;
        } catch {
          return p;
        }
      })
    );
    let added = 0;
    setAdminFriends((prev) => {
      const next = [...prev];
      for (const p of resolved) {
        if (!next.some((f) => f.username.toLowerCase() === p.username.toLowerCase())) {
          next.push(p);
          added++;
        }
      }
      return next;
    });
    showToast(added > 0 ? `Imported ${added} Roblox friends.` : 'All preset friends already imported.');
  };

  if (!siteStatusChecked) {
    return <div className="min-h-screen w-full bg-black" aria-busy="true" />;
  }

  if (fakeDeleted) {
    return <FakeDeleteScreen onRestoreFromCorner={handleCornerRestore} />;
  }

  const appShell = (
    <div
      data-page-bg={isDark ? 'white' : pageBgTheme}
      data-ui-mode={uiDesignMode}
      className={`${
        deviceMode === 'pc' ? 'min-h-screen w-full' : 'w-full h-full relative transform-gpu'
      } flex flex-col overflow-hidden transition-colors ${
        isDark ? 'bg-[#0E1117] text-[#F3F4F6]' : 'bg-[var(--rblx-page-bg)] text-[#232527]'
      }`}
    >
      {/* Hidden Corner Video (Audio Plays Once After Key Access Unlock) */}
      <video
        ref={unlockIntroVideoRef}
        src="/assets/aistudio/lv_0_20261214183511_580d6f19.mp4"
        preload="auto"
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none select-none overflow-hidden"
      />

      {/* Full-Screen Key Gate Blocking Website Until Unlocked */}
      <KeyAccessGate
        open={!isWebsiteUnlocked}
        accessKeys={accessKeys}
        colorTheme={colorTheme}
        lockNotice={lockNotice}
        fakeDeleted={fakeDeleted}
        adminAuthenticated={Boolean(adminToken)}
        adminAuthConfigured={adminAuthConfigured}
        storagePersistent={storagePersistent}
        onAdminClaim={handleAdminClaim}
        onAdminLogin={handleAdminLogin}
        onToggleFakeDelete={handleToggleFakeDelete}
        onUnlockWithKey={handleUnlockWithKey}
        onCreateKey={handleCreateKey}
        onDeleteKey={handleDeleteKey}
      />

      <div
        aria-hidden={!isWebsiteUnlocked}
        className={`flex flex-col flex-1 min-h-0 transition-all duration-200 ${
          !isWebsiteUnlocked ? 'pointer-events-none select-none blur-[4px]' : ''
        }`}
      >
      {activeTopTab === 'Create' ? (
        <CreateHubView
          username={username}
          displayName={displayName}
          avatarUrl={avatarUrl}
          onExitToRoblox={() => setActiveTopTab('Robux')}
          onOpenAdminPanel={() => setAdminPanelOpen(true)}
        />
      ) : (
        <>
      {/* Top Bar */}
      <TopNavBar
        activeTopTab={activeTopTab}
        onSelectTopTab={(tab) => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setActiveTopTab(tab);
          if (tab !== 'Robux') {
            showToast(`Viewing ${tab}`);
          }
        }}
        robuxBalance={robuxBalance}
        compactBalance={compactBalance}
        displayName={displayName}
        avatarUrl={avatarUrl}
        verifiedBadge={verifiedBadge}
        robloxPlusBadge={robloxPlusBadge}
        colorTheme={colorTheme}
        friendRequestCount={friendRequests.length}
        gearMenuOpen={gearMenuOpen}
        onGearMenuOpenChange={setGearMenuOpen}
        tourActive={tourStep !== null}
        onOpenNotifications={() => setFriendsModalOpen(true)}
        onRobuxMenuAction={(action: RobuxMenuAction) => {
          if (action === 'buy-robux') {
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(false);
            setActiveTopTab('Robux');
            setActiveSidebarNav('roblox-plus');
          } else if (action === 'transactions') {
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(true);
          } else if (action === 'redeem-codes') {
            setInfoModalMode('redeem-codes');
          }
        }}
        onGearMenuAction={(action: GearMenuAction) => {
          if (tourStep !== null) {
            setTourStep(null);
          }
          if (action === 'admin-panel') {
            setAdminPanelOpen(true);
          } else {
            setInfoModalMode(action);
          }
        }}
        onOpenDownload={() => setInfoModalMode('download')}
        onSearchAction={handleSearchAction}
        searchQueryValue={peopleSearchQuery}
        mobileSidebarOpen={mobileSidebarOpen}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        deviceMode={deviceMode}
        uiDesignMode={uiDesignMode}
        onSearchCategory={(category: SearchCategory, q: string) => {
          setTransactionsViewOpen(false);
          setMobileSidebarOpen(false);
          if (category === 'people' || category === 'communities') {
            setPeopleSearchQuery(q);
          } else if (category === 'marketplace') {
            setPeopleSearchQuery(null);
            setActiveTopTab('Marketplace');
          } else if (category === 'creator-store') {
            setPeopleSearchQuery(null);
            setActiveTopTab('Create');
          } else if (category === 'games') {
            setPeopleSearchQuery(null);
            setActiveTopTab('Charts');
          }
        }}
      />

      {/* Body: Sidebar + Main Viewport */}
      <div
        className={`flex flex-1 overflow-hidden ${
          deviceMode === 'pc' ? 'h-[calc(100vh-40px)]' : 'min-h-0'
        }`}
      >
        <LeftSidebar
          activeNav={activeSidebarNav}
          onSelectNav={handleSelectSidebarNav}
          friendRequestCount={friendRequests.length}
          onSubscribeClick={() => setCheckoutPlan(MEMBERSHIP_PLANS[0])}
          displayName={displayName}
          username={username}
          avatarUrl={avatarUrl}
          verifiedBadge={verifiedBadge}
          robloxPlusBadge={robloxPlusBadge}
          sidebarProfileStyle={sidebarProfileStyle}
          colorTheme={colorTheme}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          activeTopTab={activeTopTab}
          onSelectTopTab={(tab) => {
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(false);
            setActiveTopTab(tab);
          }}
          deviceMode={deviceMode}
          uiDesignMode={uiDesignMode}
        />

        <main
          className={`flex-1 relative overflow-y-auto overflow-x-hidden transition-colors ${
            isDark ? 'bg-[#0E1117]' : 'bg-[var(--rblx-page-bg)]'
          }`}
        >
          {/* Floating Top-Right Robux Balance & Send Pill (Robux/Plus page only) */}
          {peopleSearchQuery === null && activeTopTab !== 'Marketplace' && !transactionsViewOpen && (
            <div
              className={`flex w-fit ml-auto mr-3 mt-3 ${
                deviceMode === 'mobile'
                  ? ''
                  : 'sm:m-0 sm:w-auto sm:absolute sm:top-4 sm:right-3'
              } items-center gap-3.5 py-2 pl-4 pr-2.5 transition-all ${
                uiDesignMode === 'mali'
                  ? isDark
                    ? 'rblx-mali-card-dark !rounded-full bg-[#171C26]/95 backdrop-blur-md border border-[#2B3548]'
                    : 'rblx-mali-card !rounded-full bg-white/95 backdrop-blur-md border border-[#e3e5eb]'
                  : isDark
                    ? 'rounded-[28px] shadow-[0_2px_10px_rgba(0,0,0,0.06)] bg-[#171B24] border border-[#262B38]'
                    : 'rounded-[28px] shadow-[0_2px_10px_rgba(0,0,0,0.06)] bg-[var(--rblx-soft-card-bg)] border border-[var(--rblx-card-border)]'
              } ${tourStep === 3 ? 'z-[50]' : 'z-20'}`}
            >
              <div className={`inline-flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                <img
                  src="/assets/ui/pill-robux.png"
                  alt=""
                  className={`w-[22px] h-[22px] object-contain select-none ${
                    isDark ? 'invert brightness-200' : ''
                  }`}
                  draggable={false}
                />
                <span
                  className={`font-['Montserrat',sans-serif] text-[23px] font-bold leading-none ${
                    isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
                  }`}
                >
                  {formatRobuxDisplay(robuxBalance, compactBalance)}
                </span>
              </div>
              <button
                type="button"
                data-tour="send-robux-button"
                onClick={() => {
                  setSendRobuxRecipient(null);
                  setSendRobuxOpen(true);
                }}
                className={`text-[12.5px] font-semibold px-3 py-1.5 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  uiDesignMode === 'mali' ? 'rblx-mali-btn px-3.5' : 'rounded-[14px]'
                } ${
                  isDark
                    ? 'bg-[#262C3A] hover:bg-[#323A4D] text-[#F3F4F6]'
                    : 'bg-[#dcdde3] hover:bg-[#cfd1d9] active:bg-[#c3c6cf] text-[#232527]'
                }`}
              >
                <img
                  src="/assets/ui/pill-send.png"
                  alt=""
                  className={`w-[12px] h-[12px] object-contain select-none ${
                    isDark ? 'invert brightness-200' : ''
                  }`}
                  draggable={false}
                />
                <span>Send</span>
              </button>
            </div>
          )}

          {/* Top-Left Tutorial Completed Notification with Console Icon */}
          <AnimatePresence>
            {tutorialNotification && (
              <motion.div
                key="tutorial-done-toast"
                role="status"
                initial={{ opacity: 0, x: -24, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -16, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                onClick={() => setTutorialNotification(false)}
                className="fixed top-3 left-3 z-[70] cursor-pointer select-none group"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-[2px] rounded-[15px] bg-gradient-to-r from-[#4D77FF] to-[#2447D6] opacity-75 blur-[10px] group-hover:opacity-100 transition-opacity"
                />
                <div className="relative rounded-[14px] p-[1.5px] bg-gradient-to-r from-[#6B93FF] via-[#335FFF] to-[#1D3BB8] shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
                  <div className="relative rounded-[12.5px] bg-[#06080F]/95 backdrop-blur-xl pl-3 pr-4 py-2.5 flex items-center gap-3 overflow-hidden">
                    <div className="w-[34px] h-[34px] rounded-[9px] bg-[#0C1429] border border-[#3B66FF]/60 shadow-[0_0_16px_rgba(51,95,255,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center shrink-0">
                      <Terminal className="w-[17px] h-[17px] text-[#789BFF]" strokeWidth={2.2} />
                    </div>

                    <span className="text-[13.5px] font-bold tracking-[-0.01em] text-white whitespace-nowrap">
                      Finished the Tutorial, your all set.
                    </span>

                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 1 }}
                      animate={{ scaleX: 0 }}
                      transition={{ duration: 6, ease: 'linear' }}
                      style={{ transformOrigin: 'left' }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#5B86FF] to-[#335FFF]"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Banner Confirmation ("You sent X Robux") at top of screen when Model Style = banner */}
          <AnimatePresence>
            {sentBannerAmount !== null && (
              <motion.div
                key="sent-robux-banner"
                role="status"
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="fixed top-4 left-1/2 -translate-x-1/2 z-[90] w-[356px] max-w-[calc(100vw-32px)] rounded-[10px] bg-[#26272B] px-4 py-3 shadow-[0_10px_28px_rgba(0,0,0,0.32)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-[22px] h-[22px] rounded-full bg-white flex items-center justify-center shrink-0">
                    <Check className="w-[13px] h-[13px] text-[#26272B]" strokeWidth={3} />
                  </span>
                  <span className="text-[14.5px] font-bold text-white truncate">
                    You sent {sentBannerAmount.toLocaleString()} Robux
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSentBannerAmount(null)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded text-[#9CA3AF] hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={2.2} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Marketplace "Purchased!" Notification Toast (Normal centered size) */}
          <AnimatePresence>
            {marketplacePurchasedVisible && (
              <motion.div
                key="marketplace-purchased-banner"
                role="status"
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`fixed ${
                  uiDesignMode === 'mali' ? 'top-[52px]' : 'top-[48px]'
                } left-1/2 -translate-x-1/2 z-[95] pointer-events-none`}
              >
                <div
                  className={`min-w-[230px] max-w-[calc(100vw-32px)] rounded-[10px] px-5 py-2.5 flex items-center gap-3 shadow-[0_8px_28px_rgba(0,0,0,0.16)] border ${
                    isDark
                      ? 'bg-[#171B24] border-[#2A3142] text-white'
                      : 'bg-white border-[#E5E7EB]/90 text-[#232527]'
                  }`}
                >
                  <RobloxTiltLogo
                    className={`w-[22px] h-[22px] shrink-0 ${
                      isDark ? 'text-white' : 'text-[#232527]'
                    }`}
                  />
                  <span className="text-[15px] font-bold tracking-[-0.01em] whitespace-nowrap">
                    Purchased!
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {peopleSearchQuery !== null ? (
            <PeopleSearchView
              searchQuery={peopleSearchQuery}
              onChangeSearchQuery={(q) => setPeopleSearchQuery(q)}
              friends={adminFriends}
              pendingFriends={pendingFriendRequests}
              colorTheme={colorTheme}
              onAddFriendPerson={(person: RealRobloxPerson) => {
                const alreadyFriend = adminFriends.some(
                  (f) => f.username.toLowerCase() === person.username.toLowerCase()
                );
                if (alreadyFriend) return;
                setPendingFriendRequests((prev) => {
                  if (prev.some((f) => f.username.toLowerCase() === person.username.toLowerCase())) {
                    return prev;
                  }
                  return [
                    ...prev,
                    {
                      id: `f-${person.id}`,
                      displayName: person.displayName,
                      username: person.username,
                      avatarColor:
                        AVATAR_COLORS[(adminFriends.length + prev.length) % AVATAR_COLORS.length],
                      avatarUrl: person.avatarUrl ?? undefined,
                    },
                  ];
                });
              }}
              onSelectPersonToSendRobux={(person: RealRobloxPerson) => {
                setSendRobuxRecipient({
                  id: `f-${person.id}`,
                  displayName: person.displayName,
                  username: person.username,
                  avatarColor: AVATAR_COLORS[0],
                  avatarUrl: person.avatarUrl ?? undefined,
                });
                setSendRobuxOpen(true);
              }}
            />
          ) : activeTopTab === 'Marketplace' ? (
            <MarketplaceView
              robuxBalance={robuxBalance}
              compactBalance={compactBalance}
              hasRobloxPlus={robloxPlusBadge}
              colorTheme={colorTheme}
              giftButtonColor={giftButtonColor}
              featuredBundle={featuredBundle}
              uiDesignMode={uiDesignMode}
              bundleGiftingEnabled={bundleGiftingEnabled}
              ownedIds={ownedMarketplaceIds}
              cartIds={marketplaceCartIds}
              onToggleCartItem={(itemId) => {
                setMarketplaceCartIds((prev) =>
                  prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
                );
              }}
              onBuyItem={(item, chargedPrice) => {
                const cost = typeof chargedPrice === 'number' ? chargedPrice : item.price;
                if (robuxBalance < cost) return false;
                setRobuxBalance((prev) => prev - cost);
                setOutgoingRobux((prev) => prev + cost);
                setOwnedMarketplaceIds((prev) =>
                  prev.includes(item.id) ? prev : [...prev, item.id]
                );
                setMarketplaceCartIds((prev) => prev.filter((id) => id !== item.id));
                triggerMarketplacePurchasedBanner();
                return true;
              }}
              onOpenGiftModal={(item) => setGiftItemTarget(item)}
              onNavigateToBuyRobux={() => {
                setPeopleSearchQuery(null);
                setTransactionsViewOpen(false);
                setActiveTopTab('Robux');
                setActiveSidebarNav('roblox-plus');
              }}
            />
          ) : transactionsViewOpen ? (
            <TransactionsView
              displayName={displayName}
              verifiedBadge={verifiedBadge}
              robuxBalance={robuxBalance}
              incomingRobux={incomingRobux}
              outgoingRobux={outgoingRobux}
              colorTheme={colorTheme}
              onBuyRobuxClick={() => {
                setTransactionsViewOpen(false);
                setActiveTopTab('Robux');
                setActiveSidebarNav('roblox-plus');
              }}
              onFooterLinkClick={(label) => {
                if (label === 'Buy Gift Cards') {
                  setInfoModalMode('redeem-codes');
                } else if (label === 'Help') {
                  setInfoModalMode('help-safety');
                }
              }}
            />
          ) : (
            <>
              {/* Hero Banner with Exact Extracted Wireframe Mesh */}
              <section
                className={`relative px-6 flex flex-col items-center justify-center ${
                  deviceMode === 'mobile'
                    ? 'pt-[48px] pb-[28px]'
                    : deviceMode === 'ipad'
                      ? 'pt-[84px] pb-[44px]'
                      : 'pt-[110px] lg:pt-[152px] pb-[56px] lg:pb-[74px]'
                }`}
              >
                <div
                  className={
                    isDark
                      ? 'opacity-25 invert pointer-events-none'
                      : 'pointer-events-none mix-blend-multiply'
                  }
                >
                  <HeroWireframeMesh />
                </div>
                <h1
                  className={`relative z-10 text-center font-extrabold leading-[1.09] tracking-[-0.025em] ${
                    deviceMode === 'mobile' ? 'text-[34px]' : 'text-[36px] sm:text-[44px]'
                  } ${
                    isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                  }`}
                >
                  Enjoy up to 25%
                  <br />
                  more Robux
                </h1>
              </section>

              {/* Main Centered Content Column */}
              <div
                className={`max-w-[750px] mx-auto pb-6 ${
                  deviceMode === 'mobile' ? 'px-4' : 'px-4 sm:px-0'
                }`}
              >
                {/* Section 1: New on Roblox */}
                <section aria-labelledby="new-on-roblox-heading">
                  <div className="flex items-center justify-between gap-4 mb-3.5">
                    <div className="flex items-center gap-2">
                      <span className={isDark ? 'invert brightness-200 inline-flex' : 'inline-flex'}>
                        <RobloxPlusHexIcon className="w-[24px] h-[24px]" />
                      </span>
                      <h2
                        id="new-on-roblox-heading"
                        className={`text-[23px] font-bold tracking-[-0.02em] leading-tight ${
                          isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                        }`}
                      >
                        New on Roblox
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInfoModalMode('learn-more')}
                      className={`text-[13.5px] font-medium underline underline-offset-2 transition-colors cursor-pointer whitespace-nowrap ${
                        isDark
                          ? 'text-[#D1D5DB] hover:text-[#6B93FF]'
                          : 'text-[#202225] hover:text-[#335fff]'
                      }`}
                    >
                      Learn more
                    </button>
                  </div>

                  {/* 3 Pricing Cards + Carousel Arrow */}
                  <div className="relative">
                    {carouselOffset > 0 && (
                      <button
                        type="button"
                        onClick={() => setCarouselOffset((o) => Math.max(0, o - 1))}
                        aria-label="Previous membership plans"
                        className={`${
                          deviceMode === 'mobile'
                            ? 'hidden'
                            : deviceMode === 'ipad'
                              ? 'flex'
                              : 'hidden md:flex'
                        } w-[38px] h-[38px] rounded-full bg-[#242629]/90 hover:bg-[#111213] text-white items-center justify-center shadow-md absolute -left-[19px] top-1/2 -translate-y-1/2 z-10 cursor-pointer transition-transform hover:scale-105`}
                      >
                        <ChevronLeft className="w-5 h-5" strokeWidth={2.3} />
                      </button>
                    )}

                    <div
                      className={`grid gap-3 ${
                        deviceMode === 'mobile'
                          ? 'grid-cols-1'
                          : deviceMode === 'ipad'
                            ? 'grid-cols-2'
                            : 'grid-cols-1 md:grid-cols-3'
                      }`}
                    >
                      {visiblePlans.map((plan) => (
                        <MembershipCard
                          key={plan.id}
                          plan={plan}
                          isActive={activePlanId === plan.id}
                          hasAnyActivePlan={activePlanId !== null}
                          colorTheme={colorTheme}
                          uiDesignMode={uiDesignMode}
                          onSelect={(p) => setCheckoutPlan(p)}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCarouselOffset((o) => (o < maxOffset ? o + 1 : 0))
                      }
                      aria-label="More membership plans"
                      className={`${
                        deviceMode === 'mobile'
                          ? 'hidden'
                          : deviceMode === 'ipad'
                            ? 'flex'
                            : 'hidden md:flex'
                      } w-[38px] h-[38px] rounded-full bg-[#242629]/90 hover:bg-[#111213] text-white items-center justify-center shadow-md absolute -right-[19px] top-1/2 -translate-y-1/2 z-10 cursor-pointer transition-transform hover:scale-105`}
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={2.3} />
                    </button>
                  </div>
                </section>

                {/* Section 2: Bonus item we picked for you */}
                <section aria-labelledby="bonus-item-heading" className="mt-6">
                  <h2
                    id="bonus-item-heading"
                    className={`text-[23px] font-bold tracking-[-0.02em] leading-tight mb-3 ${
                      isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                    }`}
                  >
                    Bonus item we picked for you
                  </h2>

                  <button
                    type="button"
                    onClick={() => setInfoModalMode('adopt-me')}
                    aria-label="Adopt Me! +1 Pet Pen Slot Bonus Item"
                    className={`relative rounded-b-none border border-b-0 overflow-hidden w-full block cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#335fff] ${
                      uiDesignMode === 'mali' ? 'rounded-t-[22px]' : 'rounded-t-[12px]'
                    } ${
                      isDark ? 'border-[#262B38]' : 'border-[var(--rblx-card-border)]'
                    }`}
                  >
                    <img
                      src="/assets/aistudio/Screenshot_2026-12-11_161732_06029ab5.png"
                      alt="[DAY 11 🎁] Adopt Me! +1 Pet Pen Slot"
                      className="w-full h-auto block select-none transition-transform duration-200 group-hover:scale-[1.005]"
                      draggable={false}
                    />
                  </button>
                </section>

                {/* Section 3 & 4: Robux Tiers, Robux packages & FAQ */}
                <RobuxPackagesAndFaq
                  colorTheme={colorTheme}
                  forceMobile={deviceMode === 'mobile'}
                  uiDesignMode={uiDesignMode}
                  onSelectPackage={(pkg) => setSelectedPackage(pkg)}
                />
              </div>

              <RobloxFooter
                colorTheme={colorTheme}
                onFooterLinkClick={(label) => {
                  if (label === 'Buy Gift Cards') {
                    setInfoModalMode('redeem-codes');
                  } else if (label === 'Help') {
                    setInfoModalMode('help-safety');
                  }
                }}
              />
            </>
          )}
        </main>
      </div>

      {/* Bottom-Right Floating Chat Bar */}
      <ChatDrawer
        threads={chatThreads}
        colorTheme={colorTheme}
        forceMobile={deviceMode === 'mobile'}
        onSendMessage={handleSendChatMessage}
      />
        </>
      )}

      {/* Interactive Modals */}
      <CheckoutModal
        plan={checkoutPlan}
        activePlanId={activePlanId}
        colorTheme={colorTheme}
        onClose={() => setCheckoutPlan(null)}
        onConfirm={handleConfirmPlan}
      />

      <BuyRobuxPackageModal
        pkg={selectedPackage}
        colorTheme={colorTheme}
        uiStyle={buyRobuxUiStyle}
        onClose={() => setSelectedPackage(null)}
        onConfirm={(pkg) => {
          setRobuxBalance((prev) => prev + pkg.amount);
          setIncomingRobux((prev) => prev + pkg.amount);
          setSelectedPackage(null);
          showToast(`Added ${pkg.amount.toLocaleString()} Robux to your balance!`);
        }}
      />

      <SendRobuxModal
        open={sendRobuxOpen}
        robuxBalance={robuxBalance}
        compactBalance={compactBalance}
        friends={adminFriends}
        initialRecipient={sendRobuxRecipient}
        confirmationStyle={confirmationStyle}
        tickColor={tickColor}
        colorTheme={colorTheme}
        onClose={() => {
          setSendRobuxOpen(false);
          setSendRobuxRecipient(null);
        }}
        onSend={handleSendRobux}
        onNavigateToBuyRobux={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setActiveTopTab('Robux');
          setActiveSidebarNav('roblox-plus');
        }}
      />

      <GiftItemModal
        open={Boolean(giftItemTarget)}
        item={giftItemTarget}
        robuxBalance={robuxBalance}
        compactBalance={compactBalance}
        friends={adminFriends}
        colorTheme={colorTheme}
        onClose={() => setGiftItemTarget(null)}
        onSendGift={(item) => {
          if (robuxBalance < item.price) return;
          setRobuxBalance((prev) => prev - item.price);
          setOutgoingRobux((prev) => prev + item.price);
        }}
        onNavigateToBuyRobux={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setActiveTopTab('Robux');
          setActiveSidebarNav('roblox-plus');
        }}
      />

      <FriendRequestsModal
        open={friendsModalOpen}
        requests={friendRequests}
        colorTheme={colorTheme}
        onClose={() => setFriendsModalOpen(false)}
        onAccept={handleAcceptFriend}
        onDecline={handleDeclineFriend}
      />

      <InfoModal
        mode={infoModalMode}
        displayName={displayName}
        avatarUrl={avatarUrl}
        robuxBalance={robuxBalance}
        colorTheme={colorTheme}
        onClose={() => setInfoModalMode(null)}
        onSubscribePlus={() => setCheckoutPlan(MEMBERSHIP_PLANS[0])}
        onLogoutConfirm={() => showToast(`Logged out of ${displayName}.`)}
      />

      <AdminPanelModal
        open={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        displayName={displayName}
        username={username}
        avatarUrl={avatarUrl}
        verifiedBadge={verifiedBadge}
        robloxPlusBadge={robloxPlusBadge}
        colorTheme={colorTheme}
        compactBalance={compactBalance}
        robuxBalance={robuxBalance}
        activePlanId={activePlanId}
        friends={adminFriends}
        pendingFriends={pendingFriendRequests}
        onAcceptPendingFriend={(pending) => {
          setPendingFriendRequests((prev) =>
            prev.filter(
              (item) =>
                item.id !== pending.id &&
                item.username.toLowerCase() !== pending.username.toLowerCase()
            )
          );
          setAdminFriends((prev) => {
            if (prev.some((f) => f.username.toLowerCase() === pending.username.toLowerCase())) {
              return prev;
            }
            return [...prev, pending];
          });
          showToast(`Added ${pending.displayName} (@${pending.username}) to friends.`);
        }}
        onSaveAccount={(payload) => {
          setDisplayName(payload.displayName);
          setUsername(payload.username);
          setRobuxBalance(payload.robuxBalance);
          showToast(
            `Saved account (${payload.displayName} · ${payload.robuxBalance.toLocaleString()} R$).`
          );
        }}
        onToggleVerified={(val) => {
          setVerifiedBadge(val);
          showToast(val ? 'Verified badge enabled.' : 'Verified badge hidden.');
        }}
        onToggleRobloxPlusBadge={(val) => {
          setRobloxPlusBadge(val);
          showToast(val ? 'Roblox Plus badge enabled.' : 'Roblox Plus badge hidden.');
        }}
        onChangeTheme={(theme) => {
          setColorTheme(theme);
          showToast(`Switched to ${theme === 'dark' ? 'Dark' : 'Light'} theme.`);
        }}
        onToggleCompactBalance={(val) => {
          setCompactBalance(val);
          showToast(val ? 'Compact Robux balance enabled.' : 'Full Robux balance enabled.');
        }}
        onSyncFromRoblox={handleSyncFromRoblox}
        onSelectPlanId={(planId) => {
          setActivePlanId(planId);
          setRobloxPlusBadge(Boolean(planId));
          showToast(planId ? `Activated plan: ${planId}.` : 'Cleared active plan.');
        }}
        onAddFriend={handleAddAdminFriend}
        onRemoveFriend={(id) => {
          setAdminFriends((prev) => prev.filter((f) => f.id !== id));
          showToast('Removed friend from recipients list.');
        }}
        onImportFriends={() => {
          void handleImportFriends();
        }}
        onSaveFriendsList={() => {
          showToast(`Saved ${adminFriends.length} recipients to device.`);
        }}
        onClearFriends={() => {
          setAdminFriends([]);
          showToast('Cleared friends recipients list.');
        }}
        onSendRobuxToFriend={(friend) => {
          setAdminPanelOpen(false);
          setSendRobuxRecipient(friend);
          setSendRobuxOpen(true);
        }}
        onDeductRobux={(amount, _recipient, _reason) => {
          if (robuxBalance < amount) return false;
          setRobuxBalance((prev) => prev - amount);
          return true;
        }}
        confirmationStyle={confirmationStyle}
        onChangeConfirmationStyle={(style) => setConfirmationStyle(style)}
        onPreviewBannerStyle={() => triggerSentBanner(100)}
        pageBgTheme={pageBgTheme}
        onChangePageBgTheme={(bg) => setPageBgTheme(bg)}
        sidebarProfileStyle={sidebarProfileStyle}
        onChangeSidebarProfileStyle={(style) => setSidebarProfileStyle(style)}
        tickColor={tickColor}
        onChangeTickColor={(color) => setTickColor(color)}
        giftButtonColor={giftButtonColor}
        onChangeGiftButtonColor={(color) => setGiftButtonColor(color)}
        adminPanelMode={adminPanelMode}
        onChangeAdminPanelMode={(mode) => setAdminPanelMode(mode)}
        buyRobuxUiStyle={buyRobuxUiStyle}
        onChangeBuyRobuxUiStyle={(style) => setBuyRobuxUiStyle(style)}
        incomingRobux={incomingRobux}
        outgoingRobux={outgoingRobux}
        onChangeIncomingRobux={(val) => setIncomingRobux(val)}
        onChangeOutgoingRobux={(val) => setOutgoingRobux(val)}
        onOpenTransactionsPage={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(true);
        }}
        featuredBundle={featuredBundle}
        onChangeFeaturedBundle={(bundle) => setFeaturedBundle(bundle)}
        onOpenMarketplacePage={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setActiveTopTab('Marketplace');
        }}
        deviceMode={deviceMode}
        onChangeDeviceMode={(mode) => {
          setDeviceMode(mode);
          setMobileSidebarOpen(false);
        }}
        uiDesignMode={uiDesignMode}
        onChangeUiDesignMode={(mode) => setUiDesignMode(mode)}
        bundleGiftingEnabled={bundleGiftingEnabled}
        onToggleBundleGifting={(enabled) => setBundleGiftingEnabled(enabled)}
        persistItemOwned={persistItemOwned}
        onTogglePersistItemOwned={(enabled) => {
          setPersistItemOwned(enabled);
          if (!enabled) {
            setOwnedMarketplaceIds([]);
          }
        }}
        ownedMarketplaceCount={ownedMarketplaceIds.length}
        onResetOwnedMarketplaceItems={() => setOwnedMarketplaceIds([])}
        accessKeys={accessKeys}
        activeAccessKey={activeAccessKey}
        onLockWebsite={() => {
          setAdminPanelOpen(false);
          setUnlockedAccessKey(null);
          setLockNotice(null);
        }}
        onShowToast={showToast}
      />

      <OnboardingTour
        step={isWebsiteUnlocked ? tourStep : null}
        onNext={() => {
          if (tourStep === 1) {
            setGearMenuOpen(true);
            setTourStep(2);
          } else if (tourStep === 2) {
            setGearMenuOpen(false);
            setTourStep(3);
          }
        }}
        onFinish={() => {
          setTourStep(null);
          setGearMenuOpen(false);
          setTutorialNotification(true);
          window.setTimeout(() => {
            setTutorialNotification(false);
          }, 6000);
        }}
      />
      </div>
    </div>
  );

  if (deviceMode === 'pc') {
    return appShell;
  }

  return (
    <div className="min-h-screen w-full bg-[#0E1117] flex flex-col items-center justify-center p-2.5 sm:p-4 gap-3 overflow-hidden">
      {/* Persistent Device Preview Bar so user can always switch between Mobile, iPad, or PC */}
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[12px] bg-[#171B24] border border-[#262B38] shadow-[0_8px_24px_rgba(0,0,0,0.45)] shrink-0 z-50">
        <button
          type="button"
          onClick={() => {
            setDeviceMode('mobile');
            setMobileSidebarOpen(false);
          }}
          className={`px-3 py-1 rounded-[8px] text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            deviceMode === 'mobile'
              ? 'bg-[#2558FF] text-white'
              : 'text-[#D1D5DB] hover:bg-[#222836]'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Mobile</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDeviceMode('ipad');
            setMobileSidebarOpen(false);
          }}
          className={`px-3 py-1 rounded-[8px] text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            deviceMode === 'ipad'
              ? 'bg-[#2558FF] text-white'
              : 'text-[#D1D5DB] hover:bg-[#222836]'
          }`}
        >
          <Tablet className="w-3.5 h-3.5" />
          <span>iPad</span>
        </button>

        <div className="w-[1px] h-4 bg-[#262B38] mx-0.5" />

        <button
          type="button"
          onClick={() => {
            setDeviceMode('pc');
            setMobileSidebarOpen(false);
          }}
          className="px-3 py-1 rounded-[8px] text-[12px] font-bold inline-flex items-center gap-1.5 bg-[#222836] hover:bg-[#2E3548] text-white transition-colors cursor-pointer"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Back to PC Mode</span>
        </button>
      </div>

      {/* Centered Device Frame */}
      <div
        className={`relative overflow-hidden border-[6px] border-[#262B38] shadow-[0_24px_70px_rgba(0,0,0,0.65)] flex flex-col shrink-0 ${
          deviceMode === 'mobile'
            ? 'w-[390px] max-w-full h-[844px] max-h-[calc(100vh-76px)] rounded-[28px]'
            : 'w-[820px] max-w-full h-[1000px] max-h-[calc(100vh-76px)] rounded-[22px]'
        }`}
      >
        {appShell}
      </div>
    </div>
  );
}
