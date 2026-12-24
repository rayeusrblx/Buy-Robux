import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Gift, Monitor, RotateCcw, Smartphone, Tablet, Terminal, Upload, X } from 'lucide-react';
import { SearchCategory, TopNavBar, TopTab, GearMenuAction, RobuxMenuAction } from './components/TopNavBar';
import { LeftSidebar, SidebarNavId } from './components/LeftSidebar';
import { MembershipCard } from './components/MembershipCard';
import {
  BlueExplosionIcon,
  HeroWireframeMesh,
  RobloxPlusHexIcon,
  RobloxTiltLogo,
  RobuxCoinIcon,
} from './components/RobloxIcons';
import {
  BuyRobuxPackageModal,
  ChatDrawer,
  ChatFriendEntry,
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
import { LoggedInRobloxUser, RobloxLoginScreen } from './components/RobloxLoginScreen';
import { SavedRobloxAccount, SwitchAccountsModal } from './components/SwitchAccountsModal';
import {
  claimCloudAdminPasscode,
  createAccessKeyInCloud,
  deleteAccessKeyFromCloud,
  setGlobalFakeDeleted,
  subscribeAdminAccessKeys,
  subscribeSingleAccessKey,
  subscribeSiteStatus,
  verifyAccessKeyInCloud,
  verifyCloudAdminPasscode,
} from './firebase';
import { MarketplaceItem, MarketplaceView } from './components/MarketplaceView';
import { GiftItemModal } from './components/GiftItemModal';
import { CreateHubView } from './components/CreateHubView';
import { PeopleSearchView, RealRobloxPerson } from './components/PeopleSearchView';
import { TransactionsView } from './components/TransactionsView';
import { ProfileView } from './components/ProfileView';
import { GiftCardCodeItem, RedeemCodesView } from './components/RedeemCodesView';
import { FakeRareUsernameOverlay } from './components/FakeRareUsernameOverlay';
import {
  TiktokOverlayItem,
  TiktokOverlayLayer,
  TiktokOverlayType,
} from './components/TiktokOverlayLayer';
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
  PageBgTheme,
  ProfilePresenceStatus,
  SendProcessingStyle,
  SendRobuxFlowStyle,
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
    hasVerifiedBadge: false,
    hasRobloxPlus: false,
  },
  {
    id: 'f-flamingo',
    displayName: 'Flamingo',
    username: 'mrflimflam',
    avatarColor: '#FDE8D8',
    hasVerifiedBadge: true,
    hasRobloxPlus: false,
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
  const [activePlanDotIndex, setActivePlanDotIndex] = useState<number>(0);
  const plansCarouselRef = React.useRef<HTMLDivElement | null>(null);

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
  const [sendProcessingStyle, setSendProcessingStyle] = useState<SendProcessingStyle>('button');
  const [sendFlowStyle, setSendFlowStyle] = useState<SendRobuxFlowStyle>('standard');
  const [giftBundleOptionStyle, setGiftBundleOptionStyle] =
    useState<GiftBundleOptionStyle>('direct');
  const [hiddenGiftEditorEnabled, setHiddenGiftEditorEnabled] = useState<boolean>(false);
  const [hiddenGiftEditorOpen, setHiddenGiftEditorOpen] = useState<boolean>(false);
  const [plsDonateItemName, setPlsDonateItemName] = useState<string>('Permanent Control - Gift');
  const [plsDonateItemPrice, setPlsDonateItemPrice] = useState<number>(4000);
  const [plsDonateItemImageUrl, setPlsDonateItemImageUrl] = useState<string | null>(null);
  const [adminPanelMode, setAdminPanelMode] = useState<AdminPanelMode>('normal');
  const [buyRobuxUiStyle, setBuyRobuxUiStyle] = useState<BuyRobuxUiStyle>('classic');
  const [peopleSearchQuery, setPeopleSearchQuery] = useState<string | null>(null);
  const [transactionsViewOpen, setTransactionsViewOpen] = useState<boolean>(false);
  const [profileViewOpen, setProfileViewOpen] = useState<boolean>(false);
  const [redeemViewOpen, setRedeemViewOpen] = useState<boolean>(false);
  const [profilePresenceStatus, setProfilePresenceStatus] = useState<ProfilePresenceStatus>('online');
  const [ageCheckMode, setAgeCheckMode] = useState<AgeCheckMode>('select');
  const [profileBioOverride, setProfileBioOverride] = useState<string | null>(null);
  const [tiktokItems, setTiktokItems] = useState<TiktokOverlayItem[]>([]);
  const [tiktokLocked, setTiktokLocked] = useState<boolean>(false);
  const [giftCardCodes, setGiftCardCodes] = useState<GiftCardCodeItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('rblx-plus-gift-cards');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is GiftCardCodeItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.code === 'string' &&
          typeof item.amount === 'number' &&
          Number.isFinite(item.amount) &&
          item.amount > 0 &&
          typeof item.createdAt === 'number'
      );
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('rblx-plus-gift-cards', JSON.stringify(giftCardCodes));
    } catch {
      // Ignore storage quota errors
    }
  }, [giftCardCodes]);
  const [incomingRobux, setIncomingRobux] = useState<number>(0);
  const [outgoingRobux, setOutgoingRobux] = useState<number>(0);
  const [featuredBundle, setFeaturedBundle] = useState<FeaturedBundleId>('korblox-deathspeaker');
  const [sentBannerAmount, setSentBannerAmount] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<DevicePreviewMode>('pc');
  const [fakeRareUsernameEnabled, setFakeRareUsernameEnabled] = useState<boolean>(false);
  const [uiDesignMode, setUiDesignMode] = useState<UiDesignMode>('normal');
  const [bonusBanner, setBonusBanner] = useState<BonusBannerId>('adopt-me');
  const [bundleGiftingEnabled, setBundleGiftingEnabled] = useState<boolean>(true);
  const [persistItemOwned, setPersistItemOwned] = useState<boolean>(true);
  const [ownedMarketplaceIds, setOwnedMarketplaceIds] = useState<string[]>([]);
  const [marketplaceCartIds, setMarketplaceCartIds] = useState<string[]>([]);
  const [marketplacePurchasedVisible, setMarketplacePurchasedVisible] = useState<boolean>(false);
  const [plsSentGiftVisible, setPlsSentGiftVisible] = useState<boolean>(false);
  const purchasedToastTimerRef = React.useRef<number | null>(null);
  const plsSentGiftTimerRef = React.useRef<number | null>(null);
  const giftImageInputRef = React.useRef<HTMLInputElement | null>(null);
  const unlockIntroVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const prevWebsiteUnlockedRef = React.useRef<boolean>(false);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginAudioLocked, setLoginAudioLocked] = useState<boolean>(false);
  const [switchAccountsOpen, setSwitchAccountsOpen] = useState<boolean>(false);
  const [savedAccounts, setSavedAccounts] = useState<SavedRobloxAccount[]>([
    {
      id: 'acc-primary',
      displayName: 'flanguh',
      username: 'rayeusrblx',
      avatarUrl: '/assets/ui/flanguh-pfp.png',
      hasVerifiedBadge: true,
      hasRobloxPlus: true,
    },
  ]);
  const [activeAccountId, setActiveAccountId] = useState<string>('acc-primary');

  // Website Access Key Gate state (synced globally via Firebase Firestore)
  const [accessKeys, setAccessKeys] = useState<AccessKeyItem[]>([]);
  const [unlockedAccessKey, setUnlockedAccessKey] = useState<AccessKeyItem | null>(null);
  const [unlockedKeySource, setUnlockedKeySource] = useState<'cloud' | 'local'>('cloud');
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  // Global Fake Delete maintenance mode & passcode-derived admin session state
  const [fakeDeleted, setFakeDeleted] = useState<boolean>(false);
  const [siteStatusChecked, setSiteStatusChecked] = useState<boolean>(false);
  const [adminAuthConfigured, setAdminAuthConfigured] = useState<boolean>(false);
  const [adminKeyId, setAdminKeyId] = useState<string | null>(null);

  const activeAccessKey =
    (unlockedAccessKey
      ? accessKeys.find((k) => k.id === unlockedAccessKey.id) ?? unlockedAccessKey
      : null);
  const isWebsiteUnlocked = activeAccessKey !== null;
  const activeBonusBanner =
    BONUS_BANNER_PRESETS.find((b) => b.id === bonusBanner) ?? BONUS_BANNER_PRESETS[0];

  const isKids = ageCheckMode === 'kids';
  const effectiveColorTheme: 'light' | 'dark' = isKids ? 'light' : colorTheme;
  const isDark = effectiveColorTheme === 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-page-bg', isDark ? 'white' : pageBgTheme);
  }, [isDark, pageBgTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-age-mode', ageCheckMode);
  }, [ageCheckMode]);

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
      if (plsSentGiftTimerRef.current !== null) {
        window.clearTimeout(plsSentGiftTimerRef.current);
      }
    };
  }, []);

  const playLoginIntroAudio = React.useCallback(() => {
    const video = unlockIntroVideoRef.current;
    if (!video) {
      setLoginAudioLocked(false);
      return;
    }
    if (!video.paused && !video.ended) {
      return;
    }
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
        // Keep lock active until tap triggers audio and it finishes playing
      });
    }
  }, []);

  useEffect(() => {
    const wasUnlocked = prevWebsiteUnlockedRef.current;
    prevWebsiteUnlockedRef.current = isWebsiteUnlocked;
    const video = unlockIntroVideoRef.current;

    if (!isWebsiteUnlocked) {
      if (wasUnlocked && video) {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }
      setLoginAudioLocked(false);
      setIsLoggedIn(false);
      return;
    }

    if (wasUnlocked || isLoggedIn) return;

    setLoginAudioLocked(true);
    playLoginIntroAudio();
  }, [isWebsiteUnlocked, isLoggedIn, playLoginIntroAudio]);

  // Hydrate preset friends with live Roblox profile data (real avatar & hasVerifiedBadge)
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      INITIAL_ADMIN_FRIENDS.map(async (f) => {
        try {
          const data = await lookupRobloxUser(f.username);
          return data ? { id: f.id, data } : null;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (cancelled) return;
      setAdminFriends((prev) =>
        prev.map((friend) => {
          const found = results.find((r) => r && r.id === friend.id);
          if (!found) return friend;
          return {
            ...friend,
            displayName: found.data.displayName,
            username: found.data.username,
            avatarUrl: found.data.avatarUrl ?? friend.avatarUrl,
            hasVerifiedBadge: found.data.hasVerifiedBadge,
          };
        })
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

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

  // Listen to active key validity in real time (detects remote deletion/revocation)
  useEffect(() => {
    if (!unlockedAccessKey) return;
    const keyId = unlockedAccessKey.id;

    if (unlockedKeySource === 'cloud') {
      const unsubscribe = subscribeSingleAccessKey(
        keyId,
        (item) => {
          if (!item) {
            setUnlockedAccessKey(null);
            setAdminPanelOpen(false);
            setSendRobuxOpen(false);
            setLockNotice('Your active access key was deleted.');
            return;
          }
          if (item.expiresAt !== null && item.expiresAt <= Date.now()) {
            setUnlockedAccessKey(null);
            setAdminPanelOpen(false);
            setSendRobuxOpen(false);
            setLockNotice('Your access key has expired. Enter or create a new key.');
          }
        },
        () => {
          // Ignore transient listener errors while unlocked
        }
      );
      return unsubscribe;
    }

    let cancelled = false;
    const checkLocalKey = async () => {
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
        // Ignore transient network errors
      }
    };

    const intervalId = window.setInterval(() => void checkLocalKey(), 15000);
    const onFocus = () => void checkLocalKey();
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [unlockedAccessKey?.id, unlockedKeySource]);

  // Subscribe to global maintenance & admin vault status via Firestore
  useEffect(() => {
    let cancelled = false;
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) setSiteStatusChecked(true);
    }, 2500);

    const unsubscribe = subscribeSiteStatus(
      (status) => {
        if (cancelled) return;
        setFakeDeleted(status.fakeDeleted);
        setAdminAuthConfigured(status.authConfigured);
        setSiteStatusChecked(true);
        window.clearTimeout(fallbackTimer);
      },
      () => {
        if (!cancelled) setSiteStatusChecked(true);
      }
    );

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  // Stream admin access keys live from Firestore when authenticated with admin passcode
  useEffect(() => {
    if (!adminKeyId) {
      setAccessKeys([]);
      return;
    }

    const unsubscribe = subscribeAdminAccessKeys(
      adminKeyId,
      (items) => {
        setAccessKeys(items);
      },
      () => {
        setAdminKeyId(null);
        setAccessKeys([]);
      }
    );

    return unsubscribe;
  }, [adminKeyId]);

  const handleAdminClaim = async (passcode: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const nextKeyId = await claimCloudAdminPasscode(passcode);
      setAdminAuthConfigured(true);
      setAdminKeyId(nextKeyId);
      void fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      }).catch(() => {});
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Passcode must be')) {
        return { ok: false, error: msg };
      }
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED') || msg.startsWith('{')) {
        setAdminAuthConfigured(true);
        return {
          ok: false,
          error: 'An admin passcode is already set. Enter it to unlock Admin Panel.',
        };
      }
      return { ok: false, error: 'Unable to save admin passcode right now. Try again.' };
    }
  };

  const handleAdminLogin = async (passcode: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const verifiedKeyId = await verifyCloudAdminPasscode(passcode);
      setAdminAuthConfigured(true);
      setAdminKeyId(verifiedKeyId);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Incorrect admin passcode') || msg.includes('permission') || msg.startsWith('{')) {
        return { ok: false, error: 'Incorrect admin passcode. Please try again.' };
      }
      return { ok: false, error: 'Unable to verify admin passcode right now.' };
    }
  };

  const handleToggleFakeDelete = async (
    next: boolean
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!adminKeyId) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      await setGlobalFakeDeleted(adminKeyId, next);
      setFakeDeleted(next);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not update global maintenance status.' };
    }
  };

  const handleCornerRestore = async (
    passcode?: string
  ): Promise<{ ok: boolean; needsPasscode?: boolean; error?: string }> => {
    try {
      let activeKeyId = adminKeyId;
      if (!activeKeyId) {
        if (!passcode || !passcode.trim()) {
          return { ok: false, needsPasscode: true };
        }
        activeKeyId = await verifyCloudAdminPasscode(passcode);
        setAdminKeyId(activeKeyId);
      }
      await setGlobalFakeDeleted(activeKeyId, false);
      setFakeDeleted(false);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Incorrect admin passcode') || msg.includes('permission') || msg.startsWith('{')) {
        return {
          ok: false,
          needsPasscode: true,
          error: 'Incorrect admin passcode. Try again.',
        };
      }
      return { ok: false, error: 'Could not restore website right now. Try again.' };
    }
  };


  const showToast = (_msg: string) => {
    // Unsolicited status toast banners removed per user request
  };

  const triggerSentBanner = (amount: number) => {
    setSentBannerAmount(amount);
    window.setTimeout(() => {
      setSentBannerAmount((prev) => (prev === amount ? null : prev));
    }, 4500);
  };

  const triggerPlsSentGiftBanner = () => {
    setPlsSentGiftVisible(true);
    if (plsSentGiftTimerRef.current !== null) {
      window.clearTimeout(plsSentGiftTimerRef.current);
    }
    plsSentGiftTimerRef.current = window.setTimeout(() => {
      plsSentGiftTimerRef.current = null;
      setPlsSentGiftVisible(false);
    }, 6000);
  };

  const handleUnlockWithKey = async (
    rawKey: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const clean = rawKey.trim();
    if (!clean) {
      return { ok: false, error: 'Please enter an access key.' };
    }

    let cloudError: string | undefined;
    try {
      const cloudRes = await verifyAccessKeyInCloud(clean);
      if (cloudRes.ok && cloudRes.item) {
        setLockNotice(null);
        setUnlockedKeySource('cloud');
        setUnlockedAccessKey(cloudRes.item);
        return { ok: true };
      }
      if (cloudRes.error && cloudRes.error.includes('expired')) {
        return { ok: false, error: cloudRes.error };
      }
      cloudError = cloudRes.error;
    } catch {
      cloudError = 'Could not reach Firebase right now.';
    }

    // Fallback check against Worker / local server endpoint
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
      if (resp.ok && data.ok && data.item) {
        setLockNotice(null);
        setUnlockedKeySource('local');
        setUnlockedAccessKey(data.item);
        return { ok: true };
      }
      return {
        ok: false,
        error:
          cloudError ||
          data.error ||
          'Invalid access key. Try again or create one in Admin Panel.',
      };
    } catch {
      return {
        ok: false,
        error: cloudError || 'Could not verify access key right now. Please try again.',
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
    if (!adminKeyId) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      const created = await createAccessKeyInCloud(adminKeyId, clean, durationMs, durationLabel);
      setAccessKeys((prev) => [created, ...prev.filter((k) => k.id !== created.id)]);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('already exists')) {
        return { ok: false, error: msg };
      }
      return {
        ok: false,
        error: msg && !msg.startsWith('{') ? msg : 'Could not save access key. Please try again.',
      };
    }
  };

  const handleDeleteKey = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    if (!adminKeyId) {
      return { ok: false, error: 'Unlock Admin Panel with your passcode first.' };
    }
    try {
      await deleteAccessKeyFromCloud(adminKeyId, id);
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
    if (confirmationStyle === 'banner' && sendFlowStyle !== 'pls-donate') {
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

  const handleSendChatMessage = (
    threadId: string,
    text: string,
    friend?: ChatFriendEntry
  ) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
    setChatThreads((prev) => {
      const exists = prev.some((t) => t.id === threadId);
      if (exists) {
        return prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [...t.messages, { id: `m-${Date.now()}`, sender: 'me', text, time }],
              }
            : t
        );
      }
      if (!friend) return prev;
      return [
        ...prev,
        {
          id: threadId,
          username: friend.username,
          status: 'online',
          messages: [{ id: `m-${Date.now()}`, sender: 'me', text, time }],
        },
      ];
    });
  };

  const handleSelectSidebarNav = (id: SidebarNavId) => {
    setActiveSidebarNav(id);
    setPeopleSearchQuery(null);
    setTransactionsViewOpen(false);
    setRedeemViewOpen(false);
    setProfileViewOpen(id === 'profile');
    if (id === 'profile') {
      return;
    }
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
      setProfileBioOverride(null);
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
          hasVerifiedBadge: data.hasVerifiedBadge,
          hasRobloxPlus:
            data.username.toLowerCase() === username.toLowerCase() ? robloxPlusBadge : false,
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
      hasVerifiedBadge: false,
      hasRobloxPlus: false,
    };
    setAdminFriends((prev) => [...prev, fallbackFriend]);
    showToast(`Added ${resolvedName} (@${clean}) to Friends.`);
  };

  const handleImportFriends = async () => {
    const presets: AdminFriend[] = [
      { id: 'f-builderman', displayName: 'Builderman', username: 'builderman', avatarColor: '#E0E7FF', hasVerifiedBadge: true, hasRobloxPlus: false },
      { id: 'f-shedletsky', displayName: 'Shedletsky', username: 'Shedletsky', avatarColor: '#FEF3C7', hasVerifiedBadge: true, hasRobloxPlus: false },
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
                hasVerifiedBadge: data.hasVerifiedBadge,
                hasRobloxPlus: false,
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
      data-age-mode={ageCheckMode}
      data-ui-mode={uiDesignMode}
      className={`${
        deviceMode === 'pc' ? 'min-h-screen w-full' : 'w-full h-full relative transform-gpu'
      } flex flex-col overflow-hidden transition-colors ${
        isDark ? 'bg-[#0E1117] text-[#F3F4F6]' : 'bg-[var(--rblx-page-bg)] text-[#232527]'
      }`}
    >
      {/* Hidden Corner Video (Audio Plays Once on Login Page After Key Access Unlock) */}
      <video
        ref={unlockIntroVideoRef}
        src="/assets/aistudio/lv_0_20261214183511_580d6f19.mp4"
        preload="auto"
        playsInline
        onEnded={() => setLoginAudioLocked(false)}
        onError={() => setLoginAudioLocked(false)}
        aria-hidden="true"
        tabIndex={-1}
        className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none select-none overflow-hidden"
      />

      {/* Full-Screen Key Gate Blocking Website Until Unlocked */}
      <KeyAccessGate
        open={!isWebsiteUnlocked}
        accessKeys={accessKeys}
        colorTheme={effectiveColorTheme}
        lockNotice={lockNotice}
        fakeDeleted={fakeDeleted}
        adminAuthenticated={Boolean(adminKeyId)}
        adminAuthConfigured={adminAuthConfigured}
        onAdminClaim={handleAdminClaim}
        onAdminLogin={handleAdminLogin}
        onToggleFakeDelete={handleToggleFakeDelete}
        onUnlockWithKey={handleUnlockWithKey}
        onCreateKey={handleCreateKey}
        onDeleteKey={handleDeleteKey}
      />

      {/* Full-Screen Roblox Login Page After Key Gate, Before Tutorial */}
      {isWebsiteUnlocked && !isLoggedIn && (
        <RobloxLoginScreen
          audioLocked={loginAudioLocked}
          onUnlockAudioAttempt={playLoginIntroAudio}
          onSkipAudio={() => {
            const video = unlockIntroVideoRef.current;
            if (video) {
              video.pause();
              try {
                video.currentTime = 0;
              } catch {
                // Ignore seek errors before metadata loads
              }
            }
            setLoginAudioLocked(false);
          }}
          onLoginSuccess={(user: LoggedInRobloxUser) => {
            const nextAvatar = user.avatarUrl || '/assets/ui/flanguh-pfp.png';
            setDisplayName(user.displayName);
            setUsername(user.username);
            setVerifiedBadge(user.hasVerifiedBadge);
            setAvatarUrl(nextAvatar);
            setProfileBioOverride(null);
            setSavedAccounts([
              {
                id: 'acc-primary',
                displayName: user.displayName,
                username: user.username,
                avatarUrl: nextAvatar,
                hasVerifiedBadge: user.hasVerifiedBadge,
                hasRobloxPlus: robloxPlusBadge,
              },
            ]);
            setActiveAccountId('acc-primary');
            setSidebarProfileStyle('detailed');
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(false);
            setProfileViewOpen(false);
            setRedeemViewOpen(false);
            setActiveTopTab('Robux');
            setActiveSidebarNav('roblox-plus');
            setLoginAudioLocked(false);
            setIsLoggedIn(true);
          }}
        />
      )}

      <div
        aria-hidden={!isWebsiteUnlocked || !isLoggedIn}
        className={`flex flex-col flex-1 min-h-0 transition-all duration-200 ${
          !isWebsiteUnlocked || !isLoggedIn ? 'pointer-events-none select-none blur-[4px]' : ''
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
          setProfileViewOpen(false);
          setRedeemViewOpen(false);
          setActiveTopTab(tab);
          if (tab !== 'Robux') {
            showToast(`Viewing ${tab}`);
          }
        }}
        onOpenProfile={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setRedeemViewOpen(false);
          setProfileViewOpen(true);
          setActiveSidebarNav('profile');
        }}
        robuxBalance={robuxBalance}
        compactBalance={compactBalance}
        displayName={displayName}
        avatarUrl={avatarUrl}
        verifiedBadge={verifiedBadge}
        robloxPlusBadge={robloxPlusBadge}
        colorTheme={effectiveColorTheme}
        ageCheckMode={ageCheckMode}
        friendRequestCount={friendRequests.length}
        gearMenuOpen={gearMenuOpen}
        onGearMenuOpenChange={setGearMenuOpen}
        tourActive={tourStep !== null}
        onOpenNotifications={() => setFriendsModalOpen(true)}
        onRobuxMenuAction={(action: RobuxMenuAction) => {
          if (action === 'buy-robux') {
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(false);
            setProfileViewOpen(false);
            setRedeemViewOpen(false);
            setActiveTopTab('Robux');
            setActiveSidebarNav('roblox-plus');
          } else if (action === 'transactions') {
            setPeopleSearchQuery(null);
            setProfileViewOpen(false);
            setRedeemViewOpen(false);
            setTransactionsViewOpen(true);
          } else if (action === 'redeem-codes') {
            setPeopleSearchQuery(null);
            setTransactionsViewOpen(false);
            setProfileViewOpen(false);
            setRedeemViewOpen(true);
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
          setProfileViewOpen(false);
          setRedeemViewOpen(false);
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

      {/* Mobile Sub-Navigation Bar (Charts, Marketplace, Create, Robux) */}
      <nav
        aria-label="Mobile section navigation"
        className={`${
          deviceMode === 'mobile'
            ? 'grid'
            : deviceMode === 'ipad'
              ? 'hidden'
              : 'grid md:hidden'
        } grid-cols-4 h-[38px] w-full border-b shrink-0 z-40 transition-colors ${
          isKids
            ? 'bg-[#2A60FF] border-[#1D4EE0] text-white'
            : uiDesignMode === 'mali'
              ? isDark
                ? 'bg-[#121620]/90 border-[#263042] text-[#E5E7EB]'
                : 'bg-white/90 border-[#dce4e0] text-[#202225]'
              : isDark
                ? 'bg-[#14171F] border-[#252A36] text-[#E5E7EB]'
                : 'bg-[var(--rblx-topbar-bg)] border-[var(--rblx-topbar-border)] text-[#232527]'
        }`}
      >
        {(['Charts', 'Marketplace', 'Create', 'Robux'] as TopTab[]).map((tab) => {
          const isSelected = activeTopTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setPeopleSearchQuery(null);
                setTransactionsViewOpen(false);
                setProfileViewOpen(false);
                setRedeemViewOpen(false);
                setMobileSidebarOpen(false);
                setActiveTopTab(tab);
                if (tab !== 'Robux') {
                  showToast(`Viewing ${tab}`);
                }
              }}
              className={`relative h-full flex items-center justify-center text-[13.5px] whitespace-nowrap transition-colors cursor-pointer ${
                isKids
                  ? isSelected
                    ? 'font-bold text-white'
                    : 'font-medium text-white/85 hover:text-white'
                  : isSelected
                    ? isDark
                      ? 'font-bold text-white'
                      : 'font-bold text-[#111213]'
                    : isDark
                      ? 'font-medium text-[#D1D5DB] hover:text-white'
                      : 'font-medium text-[#232527] hover:text-[#111213]'
              }`}
            >
              <span>{tab}</span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-3 right-3 h-[2px] rounded-full ${
                    isKids || isDark ? 'bg-white' : 'bg-[#202225]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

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
          colorTheme={effectiveColorTheme}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenSwitchAccounts={() => setSwitchAccountsOpen(true)}
          deviceMode={deviceMode}
          uiDesignMode={uiDesignMode}
        />

        <main
          className={`flex-1 relative overflow-y-auto overflow-x-hidden transition-colors ${
            isDark ? 'bg-[#0E1117]' : 'bg-[var(--rblx-page-bg)]'
          }`}
        >
          {/* Floating Top-Right Robux Balance & Send Pill (Robux/Plus page only) */}
          {peopleSearchQuery === null && activeTopTab !== 'Marketplace' && !transactionsViewOpen && !profileViewOpen && !redeemViewOpen && (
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
                    isDark ? 'brightness-0 invert' : ''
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
                    isDark ? 'brightness-0 invert' : ''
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

          {/* PLS Donate "Sent Gift!" Pink Oval Pill near bottom middle (6 seconds) */}
          <AnimatePresence>
            {plsSentGiftVisible && (
              <motion.div
                key="pls-sent-gift-oval"
                role="status"
                initial={{ opacity: 0, y: 20, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[95] pointer-events-none"
              >
                <div className="rounded-full bg-[#FF4D94] px-6 py-3 shadow-[0_10px_28px_rgba(255,77,148,0.42)] flex items-center gap-2.5 text-white">
                  <Gift className="w-[20px] h-[20px] text-white shrink-0" strokeWidth={2.2} />
                  <span className="text-[16px] font-extrabold tracking-[-0.01em] whitespace-nowrap">
                    Sent Gift!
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
              colorTheme={effectiveColorTheme}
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
                      hasVerifiedBadge: person.hasVerifiedBadge,
                      hasRobloxPlus: false,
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
              colorTheme={effectiveColorTheme}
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
                setProfileViewOpen(false);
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
              colorTheme={effectiveColorTheme}
              onBuyRobuxClick={() => {
                setTransactionsViewOpen(false);
                setProfileViewOpen(false);
                setActiveTopTab('Robux');
                setActiveSidebarNav('roblox-plus');
              }}
              onFooterLinkClick={(label) => {
                if (label === 'Buy Gift Cards') {
                  setPeopleSearchQuery(null);
                  setTransactionsViewOpen(false);
                  setProfileViewOpen(false);
                  setRedeemViewOpen(true);
                } else if (label === 'Help') {
                  setInfoModalMode('help-safety');
                }
              }}
            />
          ) : profileViewOpen ? (
            <ProfileView
              displayName={displayName}
              username={username}
              avatarUrl={avatarUrl}
              verifiedBadge={verifiedBadge}
              robloxPlusBadge={robloxPlusBadge}
              presenceStatus={profilePresenceStatus}
              bioOverride={profileBioOverride}
              onSaveBio={(nextBio) => setProfileBioOverride(nextBio)}
              colorTheme={effectiveColorTheme}
              onFooterLinkClick={(label) => {
                if (label === 'Buy Gift Cards') {
                  setPeopleSearchQuery(null);
                  setTransactionsViewOpen(false);
                  setProfileViewOpen(false);
                  setRedeemViewOpen(true);
                } else if (label === 'Help') {
                  setInfoModalMode('help-safety');
                }
              }}
            />
          ) : redeemViewOpen ? (
            <RedeemCodesView
              colorTheme={effectiveColorTheme}
              customCodes={giftCardCodes}
              onCreditRobux={(amount, redeemedCode) => {
                setRobuxBalance((prev) => prev + amount);
                setIncomingRobux((prev) => prev + amount);
                showToast(`Redeemed ${redeemedCode} (+${amount.toLocaleString()} Robux).`);
              }}
              onFooterLinkClick={(label) => {
                if (label === 'Buy Gift Cards') {
                  setPeopleSearchQuery(null);
                  setTransactionsViewOpen(false);
                  setProfileViewOpen(false);
                  setRedeemViewOpen(true);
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
                {/* Section 1: Bonus item we picked for you */}
                <section aria-labelledby="bonus-item-heading" className="mt-1">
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
                    aria-label={`${activeBonusBanner.gameTitle} ${activeBonusBanner.bonusText} Bonus Item`}
                    className={`relative rounded-b-none border border-b-0 overflow-hidden w-full block cursor-pointer group bg-[#0d1016] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#335fff] ${
                      activeBonusBanner.aspectClass
                    } ${
                      uiDesignMode === 'mali' ? 'rounded-t-[22px]' : 'rounded-t-[12px]'
                    } ${
                      isDark ? 'border-[#262B38]' : 'border-[var(--rblx-card-border)]'
                    }`}
                  >
                    <img
                      src={activeBonusBanner.imageUrl}
                      alt={`${activeBonusBanner.gameTitle} ${activeBonusBanner.bonusText}`}
                      className={`block select-none transition-transform duration-200 ${activeBonusBanner.imageClassName}`}
                      draggable={false}
                    />
                  </button>
                </section>

                {/* Section 2 & 3: Robux Tiers, Robux packages, New on Roblox (scroll carousel) & FAQ */}
                <RobuxPackagesAndFaq
                  colorTheme={effectiveColorTheme}
                  forceMobile={deviceMode === 'mobile'}
                  uiDesignMode={uiDesignMode}
                  onSelectPackage={(pkg) => setSelectedPackage(pkg)}
                  afterPackagesContent={
                    <section aria-labelledby="new-on-roblox-heading" className="mt-7">
                      <div className="flex items-center justify-between gap-4 mb-3.5">
                        <div className="flex items-center gap-2">
                          <span className={isDark ? 'brightness-0 invert inline-flex' : 'inline-flex'}>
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

                      {/* Horizontally Scrollable Membership Cards (No Arrow Circles) */}
                      <div
                        ref={plansCarouselRef}
                        onScroll={(e) => {
                          const el = e.currentTarget;
                          const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
                          const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
                          const nextIndex = Math.min(
                            MEMBERSHIP_PLANS.length - 1,
                            Math.round(ratio * (MEMBERSHIP_PLANS.length - 1))
                          );
                          setActivePlanDotIndex(nextIndex);
                        }}
                        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                      >
                        {MEMBERSHIP_PLANS.map((plan) => (
                          <div
                            key={plan.id}
                            className={`${
                              deviceMode === 'mobile'
                                ? 'w-[264px]'
                                : deviceMode === 'ipad'
                                  ? 'w-[258px]'
                                  : 'w-[264px] sm:w-[238px]'
                            } shrink-0 snap-start`}
                          >
                            <MembershipCard
                              plan={plan}
                              isActive={activePlanId === plan.id}
                              hasAnyActivePlan={activePlanId !== null}
                              colorTheme={effectiveColorTheme}
                              uiDesignMode={uiDesignMode}
                              onSelect={(p) => setCheckoutPlan(p)}
                            />
                          </div>
                        ))}
                      </div>

                      {/* 4 Centered Pagination Dots */}
                      <div
                        className="mt-3 flex items-center justify-center gap-2"
                        role="tablist"
                        aria-label="Membership plan slides"
                      >
                        {MEMBERSHIP_PLANS.map((plan, idx) => {
                          const isDotActive = activePlanDotIndex === idx;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              role="tab"
                              aria-selected={isDotActive}
                              aria-label={`View ${plan.name}`}
                              onClick={() => {
                                const container = plansCarouselRef.current;
                                if (!container) return;
                                const child = container.children[idx] as HTMLElement | undefined;
                                if (child) {
                                  container.scrollTo({
                                    left: child.offsetLeft,
                                    behavior: 'smooth',
                                  });
                                }
                                setActivePlanDotIndex(idx);
                              }}
                              className={`w-[7px] h-[7px] rounded-full transition-colors cursor-pointer ${
                                isDotActive
                                  ? isDark
                                    ? 'bg-[#E5E7EB]'
                                    : 'bg-[#B9BFC9]'
                                  : isDark
                                    ? 'bg-[#262B38] hover:bg-[#374151]'
                                    : 'bg-[#ECEEF2] hover:bg-[#D5D8DF]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </section>
                  }
                />
              </div>

              <RobloxFooter
                colorTheme={effectiveColorTheme}
                onFooterLinkClick={(label) => {
                  if (label === 'Buy Gift Cards') {
                    setPeopleSearchQuery(null);
                    setTransactionsViewOpen(false);
                    setProfileViewOpen(false);
                    setRedeemViewOpen(true);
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
        friends={adminFriends}
        colorTheme={effectiveColorTheme}
        forceMobile={deviceMode === 'mobile'}
        onSendMessage={handleSendChatMessage}
      />
        </>
      )}

      {/* Interactive Modals */}
      <CheckoutModal
        plan={checkoutPlan}
        activePlanId={activePlanId}
        colorTheme={effectiveColorTheme}
        onClose={() => setCheckoutPlan(null)}
        onConfirm={handleConfirmPlan}
      />

      <BuyRobuxPackageModal
        pkg={selectedPackage}
        colorTheme={effectiveColorTheme}
        uiStyle={buyRobuxUiStyle}
        onClose={() => setSelectedPackage(null)}
        onCreditPackage={(pkg) => {
          setRobuxBalance((prev) => prev + pkg.amount);
          setIncomingRobux((prev) => prev + pkg.amount);
        }}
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
        sendProcessingStyle={sendProcessingStyle}
        sendFlowStyle={sendFlowStyle}
        plsDonateItemName={plsDonateItemName}
        plsDonateItemPrice={plsDonateItemPrice}
        plsDonateItemImageUrl={plsDonateItemImageUrl}
        tickColor={tickColor}
        colorTheme={effectiveColorTheme}
        forceMobile={deviceMode === 'mobile'}
        onClose={() => {
          setSendRobuxOpen(false);
          setSendRobuxRecipient(null);
        }}
        onPlsDonateCompleteClose={triggerPlsSentGiftBanner}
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
        colorTheme={effectiveColorTheme}
        giftBundleOptionStyle={giftBundleOptionStyle}
        forceMobile={deviceMode === 'mobile'}
        onClose={() => setGiftItemTarget(null)}
        onSendGift={(item, _recipientUsername, chargedPrice) => {
          const cost = typeof chargedPrice === 'number' ? chargedPrice : item.price;
          if (robuxBalance < cost) return;
          setRobuxBalance((prev) => prev - cost);
          setOutgoingRobux((prev) => prev + cost);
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
        colorTheme={effectiveColorTheme}
        onClose={() => setFriendsModalOpen(false)}
        onAccept={handleAcceptFriend}
        onDecline={handleDeclineFriend}
      />

      <InfoModal
        mode={infoModalMode}
        displayName={displayName}
        avatarUrl={avatarUrl}
        robuxBalance={robuxBalance}
        bonusBanner={bonusBanner}
        colorTheme={effectiveColorTheme}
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
        profilePresenceStatus={profilePresenceStatus}
        onChangeProfilePresenceStatus={(status) => {
          setProfilePresenceStatus(status);
          const label = status === 'in-game' ? 'In Game' : status === 'studio' ? 'Studio' : 'Online';
          showToast(`Profile status set to ${label}.`);
        }}
        ageCheckMode={ageCheckMode}
        onChangeAgeCheckMode={(mode) => {
          setAgeCheckMode(mode);
          const label =
            mode === 'kids'
              ? 'Roblox Kids'
              : mode === 'select'
                ? 'Roblox Select'
                : 'Normal Roblox';
          showToast(`Age check set to ${label}.`);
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
        onToggleFriendPlus={(id) => {
          setAdminFriends((prev) =>
            prev.map((f) => (f.id === id ? { ...f, hasRobloxPlus: !f.hasRobloxPlus } : f))
          );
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
        sendProcessingStyle={sendProcessingStyle}
        onChangeSendProcessingStyle={(style) => setSendProcessingStyle(style)}
        sendFlowStyle={sendFlowStyle}
        onChangeSendFlowStyle={(style) => setSendFlowStyle(style)}
        giftBundleOptionStyle={giftBundleOptionStyle}
        onChangeGiftBundleOptionStyle={(style) => setGiftBundleOptionStyle(style)}
        hiddenGiftEditorEnabled={hiddenGiftEditorEnabled}
        onToggleHiddenGiftEditor={(enabled) => setHiddenGiftEditorEnabled(enabled)}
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
          setProfileViewOpen(false);
          setRedeemViewOpen(false);
          setTransactionsViewOpen(true);
        }}
        featuredBundle={featuredBundle}
        onChangeFeaturedBundle={(bundle) => setFeaturedBundle(bundle)}
        onOpenMarketplacePage={() => {
          setPeopleSearchQuery(null);
          setTransactionsViewOpen(false);
          setProfileViewOpen(false);
          setRedeemViewOpen(false);
          setActiveTopTab('Marketplace');
        }}
        deviceMode={deviceMode}
        onChangeDeviceMode={(mode) => {
          setDeviceMode(mode);
          setMobileSidebarOpen(false);
        }}
        uiDesignMode={uiDesignMode}
        onChangeUiDesignMode={(mode) => setUiDesignMode(mode)}
        fakeRareUsernameEnabled={fakeRareUsernameEnabled}
        onToggleFakeRareUsername={(enabled) => setFakeRareUsernameEnabled(enabled)}
        bonusBanner={bonusBanner}
        onChangeBonusBanner={(banner) => setBonusBanner(banner)}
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
        tiktokItems={tiktokItems}
        tiktokLocked={tiktokLocked}
        onToggleTiktokLocked={(locked) => setTiktokLocked(locked)}
        onAddTiktokItem={(type: TiktokOverlayType, payload) => {
          const vw = typeof window !== 'undefined' ? window.innerWidth : 900;
          const vh = typeof window !== 'undefined' ? window.innerHeight : 700;
          const offset = (tiktokItems.length % 5) * 18;
          const defaultWidth = type === 'image' ? 220 : type === 'box-text' ? 260 : 280;
          const defaultFontSize = type === 'outlined-text' ? 32 : type === 'box-text' ? 20 : 20;
          const newItem: TiktokOverlayItem = {
            id: `tt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type,
            text: payload.text,
            imageUrl: payload.imageUrl,
            x: Math.max(20, Math.round(vw / 2 - defaultWidth / 2 + offset)),
            y: Math.max(60, Math.round(vh / 2 - 40 + offset)),
            width: defaultWidth,
            fontSize: defaultFontSize,
          };
          setTiktokItems((prev) => [...prev, newItem]);
        }}
        onUpdateTiktokItem={(id, patch) => {
          setTiktokItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
          );
        }}
        onRemoveTiktokItem={(id) => {
          setTiktokItems((prev) => prev.filter((item) => item.id !== id));
        }}
        onClearTiktokItems={() => {
          setTiktokItems([]);
          showToast('Cleared all TikTok overlays.');
        }}
        giftCardCodes={giftCardCodes}
        onCreateGiftCard={(rawCode, amount) => {
          const sanitized = rawCode.replace(/[^A-Za-z0-9-]/g, '').toUpperCase().trim();
          const normalized = sanitized.replace(/-/g, '');
          if (!normalized) {
            return { ok: false, error: 'Code must include at least one letter or number.' };
          }
          if (!Number.isFinite(amount) || amount <= 0) {
            return { ok: false, error: 'Amount must be greater than 0.' };
          }
          const exists = giftCardCodes.some(
            (card) => card.code.replace(/[\s-]+/g, '').toUpperCase() === normalized
          );
          if (exists) {
            return { ok: false, error: 'That gift card code already exists.' };
          }
          const nextItem: GiftCardCodeItem = {
            id: `gc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            code: sanitized,
            amount: Math.floor(amount),
            createdAt: Date.now(),
          };
          setGiftCardCodes((prev) => [nextItem, ...prev]);
          return { ok: true };
        }}
        onDeleteGiftCard={(id) => {
          setGiftCardCodes((prev) => prev.filter((card) => card.id !== id));
          showToast('Deleted gift card code.');
        }}
        onClearGiftCards={() => {
          setGiftCardCodes([]);
          showToast('Cleared all gift card codes.');
        }}
        onShowToast={showToast}
      />

      <TiktokOverlayLayer
        items={tiktokItems}
        locked={tiktokLocked}
        onUpdateItem={(id, patch) => {
          setTiktokItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
          );
        }}
        onRemoveItem={(id) => {
          setTiktokItems((prev) => prev.filter((item) => item.id !== id));
        }}
      />

      <FakeRareUsernameOverlay
        open={fakeRareUsernameEnabled}
        onExit={() => setFakeRareUsernameEnabled(false)}
      />

      <SwitchAccountsModal
        open={switchAccountsOpen}
        accounts={savedAccounts.map((acc) =>
          acc.id === activeAccountId
            ? {
                ...acc,
                displayName,
                username,
                avatarUrl,
                hasVerifiedBadge: verifiedBadge,
                hasRobloxPlus: robloxPlusBadge,
              }
            : acc
        )}
        activeAccountId={activeAccountId}
        onClose={() => setSwitchAccountsOpen(false)}
        onSelectAccount={(targetId) => {
          const syncedList = savedAccounts.map((acc) =>
            acc.id === activeAccountId
              ? {
                  ...acc,
                  displayName,
                  username,
                  avatarUrl,
                  hasVerifiedBadge: verifiedBadge,
                  hasRobloxPlus: robloxPlusBadge,
                }
              : acc
          );
          const nextAcc = syncedList.find((acc) => acc.id === targetId);
          if (!nextAcc) return;
          setSavedAccounts(syncedList);
          setActiveAccountId(nextAcc.id);
          setDisplayName(nextAcc.displayName);
          setUsername(nextAcc.username);
          setAvatarUrl(nextAcc.avatarUrl);
          setVerifiedBadge(nextAcc.hasVerifiedBadge);
          setRobloxPlusBadge(nextAcc.hasRobloxPlus);
          setProfileBioOverride(null);
        }}
        onAddAccount={async (query) => {
          try {
            const data = await lookupRobloxUser(query);
            if (!data) {
              return { ok: false, error: 'Roblox account not found.' };
            }
            const cleanLower = data.username.toLowerCase();
            const currentSynced = savedAccounts.map((acc) =>
              acc.id === activeAccountId
                ? {
                    ...acc,
                    displayName,
                    username,
                    avatarUrl,
                    hasVerifiedBadge: verifiedBadge,
                    hasRobloxPlus: robloxPlusBadge,
                  }
                : acc
            );
            if (currentSynced.some((acc) => acc.username.toLowerCase() === cleanLower)) {
              return { ok: false, error: `@${data.username} is already in Switch Accounts.` };
            }
            const matchingFriend = adminFriends.find(
              (f) => f.username.toLowerCase() === cleanLower
            );
            const newAccount: SavedRobloxAccount = {
              id: `acc-${data.id}-${Date.now()}`,
              displayName: data.displayName,
              username: data.username,
              avatarUrl: data.avatarUrl || '/assets/ui/flanguh-pfp.png',
              hasVerifiedBadge: data.hasVerifiedBadge,
              hasRobloxPlus: Boolean(matchingFriend?.hasRobloxPlus),
            };
            setSavedAccounts([...currentSynced, newAccount]);
            return { ok: true };
          } catch (err) {
            return {
              ok: false,
              error: err instanceof Error ? err.message : 'Roblox account not found.',
            };
          }
        }}
      />

      <OnboardingTour
        step={isWebsiteUnlocked && isLoggedIn ? tourStep : null}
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

      {hiddenGiftEditorEnabled && (
        <button
          type="button"
          onClick={() => setHiddenGiftEditorOpen(true)}
          tabIndex={-1}
          className="fixed bottom-0 right-0 w-[88px] h-[88px] z-[65] opacity-0 bg-transparent border-0 p-0 m-0 select-none cursor-default focus:outline-none"
        />
      )}

      <AnimatePresence>
        {hiddenGiftEditorOpen && (
          <motion.div
            key="hidden-gift-editor-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setHiddenGiftEditorOpen(false)}
            className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[440px] rounded-[18px] bg-[#1B1D22] border border-[#2C303A] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="text-[17px] font-bold text-white">Edit Buy Item</h3>
                <button
                  type="button"
                  onClick={() => setHiddenGiftEditorOpen(false)}
                  aria-label="Close"
                  className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#D1D5DB] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </button>
              </div>

              {/* Image on left + Title & Robux Amount right next to it */}
              <div className="flex items-start gap-3.5 mb-5">
                <div className="shrink-0 flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => giftImageInputRef.current?.click()}
                    className="group relative w-[62px] h-[62px] rounded-[10px] overflow-hidden border border-[#323846] hover:border-[#3B66FF] bg-[#12151C] transition-colors cursor-pointer flex items-center justify-center"
                    title="Click to upload custom image"
                  >
                    {plsDonateItemImageUrl ? (
                      <img
                        src={plsDonateItemImageUrl}
                        alt={plsDonateItemName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BlueExplosionIcon className="w-[62px] h-[62px]" />
                    )}
                    <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Upload className="w-4 h-4 text-white" />
                    </span>
                  </button>
                  <input
                    ref={giftImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setPlsDonateItemImageUrl(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    value={plsDonateItemName}
                    onChange={(e) => setPlsDonateItemName(e.target.value)}
                    placeholder="Permanent Control - Gift"
                    aria-label="Buy item title"
                    className="w-full h-[36px] px-3 rounded-[9px] bg-[#12151C] border border-[#2E3442] focus:border-[#3B66FF] text-[14px] font-bold text-white focus:outline-none"
                  />

                  <div className="flex items-center gap-2 h-[36px] px-3 rounded-[9px] bg-[#12151C] border border-[#2E3442] focus-within:border-[#3B66FF]">
                    <RobuxCoinIcon className="w-[15px] h-[15px] brightness-0 invert shrink-0" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={plsDonateItemPrice.toLocaleString()}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, '');
                        const parsed = digits ? Math.max(0, parseInt(digits, 10) || 0) : 0;
                        setPlsDonateItemPrice(parsed);
                      }}
                      aria-label="Buy item price"
                      className="w-full bg-transparent font-['Montserrat',sans-serif] text-[14px] font-semibold tabular-nums text-[#E5E7EB] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <input
                  type="url"
                  value={
                    plsDonateItemImageUrl && !plsDonateItemImageUrl.startsWith('data:')
                      ? plsDonateItemImageUrl
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    setPlsDonateItemImageUrl(val || null);
                  }}
                  placeholder="Optional image URL (or click image above to upload)"
                  aria-label="Custom image URL"
                  className="w-full h-[36px] px-3 rounded-[9px] bg-[#12151C] border border-[#2E3442] focus:border-[#3B66FF] text-[12.5px] text-[#D1D5DB] placeholder:text-[#6B7280] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPlsDonateItemName('Permanent Control - Gift');
                    setPlsDonateItemPrice(4000);
                    setPlsDonateItemImageUrl(null);
                  }}
                  className="h-[40px] px-3.5 rounded-[10px] bg-[#262B36] hover:bg-[#323846] text-[#E5E7EB] text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHiddenGiftEditorOpen(false)}
                  className="flex-1 h-[40px] rounded-[10px] bg-[#3B66FF] hover:bg-[#2F57E8] text-white text-[14px] font-bold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
