import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Delete,
  Eye,
  EyeOff,
  KeyRound,
  Menu,
  Mic,
  QrCode,
  Search,
  Settings,
  Smile,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import {
  RobloxTiltLogo,
  RobloxWordmark,
  RobuxCoinIcon,
  UserAvatar,
} from './RobloxIcons';
import { RobloxProfileData, formatCompactCount } from './ProfileView';

interface FakeRareFriend {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

interface FakeRareGame {
  id: number;
  name: string;
  rootPlaceId: number | null;
  visits: number;
  thumbnailUrl: string | null;
}

interface SavedFakeRareAccount {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  lastUsedAt: number;
}

interface FakeRareUsernameOverlayProps {
  open: boolean;
  onExit: () => void;
}

type FakeRareStep = 'accounts' | 'username' | 'password' | 'loading' | 'home' | 'logout-loading';

const RECENT_ACCOUNTS_STORAGE_KEY = 'rblx-plus-fake-rare-recent-accounts';

const RECOMMENDED_GAMES = [
  { id: 'rec-1', title: 'RIVALS', thumb: '/assets/ui/login-tiles/3365661357.png' },
  { id: 'rec-2', title: 'Driving Empire', thumb: '/assets/ui/login-tiles/4777817887.png' },
  { id: 'rec-3', title: 'Adopt Me!', thumb: '/assets/ui/login-tiles/383310974.png' },
  { id: 'rec-4', title: 'BedWars', thumb: '/assets/ui/login-tiles/2619619496.png' },
];

function loadSavedAccounts(): SavedFakeRareAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedFakeRareAccount =>
        Boolean(item) &&
        typeof item.id === 'number' &&
        typeof item.username === 'string' &&
        typeof item.displayName === 'string'
    );
  } catch {
    return [];
  }
}

// --- Brand Icons ---
function AppleLogoIcon({ className = 'w-[19px] h-[19px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function GoogleLogoIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.45c-.24 1.26-.96 2.33-2.04 3.05l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.42-.18-2.08H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.74 0 5.04-.91 6.72-2.46l-3.3-2.56c-.91.61-2.08.97-3.42.97-2.63 0-4.86-1.78-5.65-4.17H2.94v2.64C4.61 19.74 8.03 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.35 13.78A5.99 5.99 0 0 1 6.04 12c0-.62.11-1.22.31-1.78V7.58H2.94A9.99 9.99 0 0 0 2 12c0 1.61.39 3.13 1.08 4.42l3.27-2.64z"
      />
      <path
        fill="#4285F4"
        d="M12 6.05c1.49 0 2.83.51 3.88 1.52l2.91-2.91C17.03 3.04 14.74 2 12 2 8.03 2 4.61 4.26 2.94 7.58l3.41 2.64C7.14 7.83 9.37 6.05 12 6.05z"
      />
    </svg>
  );
}

// --- Loud Crunchy Mechanical Keyboard Sound (Web Audio API) ---
let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

function playCrunchyKeySound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const noiseBuf = getNoiseBuffer(ctx);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-10, now);
  comp.knee.setValueAtTime(12, now);
  comp.ratio.setValueAtTime(6, now);
  comp.attack.setValueAtTime(0.001, now);
  comp.release.setValueAtTime(0.06, now);
  comp.connect(ctx.destination);

  const snapSrc = ctx.createBufferSource();
  snapSrc.buffer = noiseBuf;
  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.setValueAtTime(2400 + Math.random() * 700, now);
  snapFilter.Q.setValueAtTime(1.25, now);
  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.95, now);
  snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
  snapSrc.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(comp);
  snapSrc.start(now);
  snapSrc.stop(now + 0.048);

  const crunchSrc = ctx.createBufferSource();
  crunchSrc.buffer = noiseBuf;
  const crunchFilter = ctx.createBiquadFilter();
  crunchFilter.type = 'highpass';
  crunchFilter.frequency.setValueAtTime(3400, now + 0.012);
  const crunchGain = ctx.createGain();
  crunchGain.gain.setValueAtTime(0.001, now);
  crunchGain.gain.linearRampToValueAtTime(0.7, now + 0.014);
  crunchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  crunchSrc.connect(crunchFilter);
  crunchFilter.connect(crunchGain);
  crunchGain.connect(comp);
  crunchSrc.start(now + 0.01);
  crunchSrc.stop(now + 0.05);

  const thockOsc = ctx.createOscillator();
  thockOsc.type = 'triangle';
  thockOsc.frequency.setValueAtTime(210 + Math.random() * 45, now);
  thockOsc.frequency.exponentialRampToValueAtTime(72, now + 0.045);
  const thockGain = ctx.createGain();
  thockGain.gain.setValueAtTime(0.85, now);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  thockOsc.connect(thockGain);
  thockGain.connect(comp);
  thockOsc.start(now);
  thockOsc.stop(now + 0.055);
}

// --- Fully Invisible Working Custom Keyboard ---
const ALPHA_ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ALPHA_ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const ALPHA_ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

const SYM_ROW_1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const SYM_ROW_2 = ['@', '#', '£', '_', '&', '-', '+', '(', ')', '/'];
const SYM_ROW_3 = ['*', '"', "'", ':', ';', '!', '?'];

function InvisibleCustomKeyboard({
  open,
  onInsert,
  onBackspace,
  onSubmit,
  onClose,
}: {
  open: boolean;
  onInsert: (text: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const [shifted, setShifted] = useState(false);
  const [numbersMode, setNumbersMode] = useState(false);

  if (!open) return null;

  const keyBaseClass =
    'rounded-[8px] flex items-center justify-center select-none cursor-pointer touch-manipulation';

  const handleChar = (ch: string) => {
    const out = !numbersMode && shifted ? ch.toUpperCase() : ch;
    onInsert(out);
    if (!numbersMode && shifted) setShifted(false);
  };

  const row1 = numbersMode ? SYM_ROW_1 : ALPHA_ROW_1;
  const row2 = numbersMode ? SYM_ROW_2 : ALPHA_ROW_2;
  const row3 = numbersMode ? SYM_ROW_3 : ALPHA_ROW_3;

  return (
    <div
      data-custom-keyboard="true"
      className="fixed inset-x-0 bottom-0 z-[130] px-1.5 sm:px-3 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] opacity-0"
      role="region"
      aria-label="Custom keyboard"
    >
      <div className="max-w-[780px] mx-auto space-y-[7px]">
        <div className="grid grid-cols-10 gap-[5px] sm:gap-[6px]">
          {row1.map((k) => (
            <button
              key={k}
              type="button"
              data-crunchy-key="true"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleChar(k)}
              className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
            >
              {!numbersMode && shifted ? k.toUpperCase() : k}
            </button>
          ))}
        </div>

        <div
          className={`grid gap-[5px] sm:gap-[6px] ${
            numbersMode ? 'grid-cols-10' : 'grid-cols-9 px-[4.8%]'
          }`}
        >
          {row2.map((k) => (
            <button
              key={k}
              type="button"
              data-crunchy-key="true"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleChar(k)}
              className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
            >
              {!numbersMode && shifted ? k.toUpperCase() : k}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-[5px] sm:gap-[6px]">
          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (numbersMode) {
                setNumbersMode(false);
              } else {
                setShifted((prev) => !prev);
              }
            }}
            aria-label={numbersMode ? 'Letters' : 'Shift'}
            className={`${keyBaseClass} w-[13.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            Shift
          </button>

          <div className="flex-1 grid grid-cols-7 gap-[5px] sm:gap-[6px]">
            {row3.map((k) => (
              <button
                key={k}
                type="button"
                data-crunchy-key="true"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChar(k)}
                className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
              >
                {!numbersMode && shifted ? k.toUpperCase() : k}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            aria-label="Backspace"
            className={`${keyBaseClass} w-[13.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            <Delete className="w-[21px] h-[21px]" />
          </button>
        </div>

        <div className="flex items-center gap-[5px] sm:gap-[6px]">
          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setNumbersMode((prev) => !prev)}
            className={`${keyBaseClass} w-[11%] h-[44px] sm:h-[48px] text-[15px] font-semibold shrink-0`}
          >
            {numbersMode ? 'ABC' : '123'}
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert('😀')}
            aria-label="Emoji"
            className={`${keyBaseClass} w-[10%] h-[44px] sm:h-[48px] shrink-0`}
          >
            <Smile className="w-[20px] h-[20px]" />
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(',')}
            aria-label="Comma"
            className={`${keyBaseClass} w-[9.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            <Mic className="w-[12px] h-[12px]" />
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(' ')}
            aria-label="Space"
            className={`${keyBaseClass} flex-1 h-[44px] sm:h-[48px]`}
          >
            English (UK)
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert('.')}
            aria-label="Period"
            className={`${keyBaseClass} w-[9.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            .
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onClose();
              onSubmit();
            }}
            aria-label="Confirm"
            className={`${keyBaseClass} w-[13.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            <Check className="w-[21px] h-[21px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function FakeRareUsernameOverlay({ open, onExit }: FakeRareUsernameOverlayProps) {
  const [step, setStep] = useState<FakeRareStep>('accounts');
  const [recentAccounts, setRecentAccounts] = useState<SavedFakeRareAccount[]>(loadSavedAccounts);
  const [manageMode, setManageMode] = useState(false);

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [checkingUser, setCheckingUser] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const [profile, setProfile] = useState<RobloxProfileData | null>(null);
  const [friends, setFriends] = useState<FakeRareFriend[]>([]);
  const [friendsCount, setFriendsCount] = useState<number>(0);
  const [userGames, setUserGames] = useState<FakeRareGame[]>([]);
  const [assetPrices, setAssetPrices] = useState<Record<string, number | null>>({});

  const [homeSubTab, setHomeSubTab] = useState<'for-you' | 'charts'>('for-you');
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const spinTimerRef = useRef<number | null>(null);
  const loadingTimerRef = useRef<number | null>(null);

  // Persist recent logged-in accounts
  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_ACCOUNTS_STORAGE_KEY, JSON.stringify(recentAccounts));
    } catch {
      // Ignore storage errors
    }
  }, [recentAccounts]);

  const recordRecentAccount = useCallback((p: RobloxProfileData) => {
    setRecentAccounts((prev) => {
      const nextEntry: SavedFakeRareAccount = {
        id: p.id,
        username: p.username,
        displayName: p.displayName || p.username,
        avatarUrl: p.avatarUrl ?? null,
        lastUsedAt: Date.now(),
      };
      return [nextEntry, ...prev.filter((a) => a.id !== p.id)].slice(0, 12);
    });
  }, []);

  // Reset UI flow when opened
  useEffect(() => {
    if (open) {
      setStep('accounts');
      setManageMode(false);
      setUsernameInput('');
      setPasswordInput('');
      setShowPassword(false);
      setCheckingUser(false);
      setLoggingIn(false);
      setErrorMsg(null);
      setKeyboardOpen(false);
      setProfile(null);
      setFriends([]);
      setFriendsCount(0);
      setUserGames([]);
      setAssetPrices({});
      setHomeSubTab('for-you');
      setMenuDrawerOpen(false);
      setProfileDrawerOpen(false);
      setLogoutModalOpen(false);
    } else {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
    };
  }, []);

  // Global loud crunchy keyboard sound whenever anything clickable is clicked while enabled
  useEffect(() => {
    if (!open) return;

    const handleGlobalPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const clickable = target.closest(
        'button, a, [role="button"], input, textarea, select, [data-clickable="true"], [data-crunchy-key="true"]'
      );
      if (clickable) {
        playCrunchyKeySound();
      }
    };

    document.addEventListener('pointerdown', handleGlobalPointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', handleGlobalPointerDown, true);
    };
  }, [open]);

  const prefetchProfileExtras = useCallback((resolvedProfile: RobloxProfileData) => {
    void fetch(`/api/roblox/friends?userId=${encodeURIComponent(String(resolvedProfile.id))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { count?: number; data?: FakeRareFriend[] } | null) => {
        if (json && Array.isArray(json.data)) {
          setFriends(json.data);
          if (typeof json.count === 'number') {
            setFriendsCount(json.count);
          }
        }
      })
      .catch(() => {});

    void fetch(`/api/roblox/user-games?userId=${encodeURIComponent(String(resolvedProfile.id))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: FakeRareGame[] } | null) => {
        if (json && Array.isArray(json.data)) {
          setUserGames(json.data);
        }
      })
      .catch(() => {});

    const assetIds = resolvedProfile.currentlyWearing.slice(0, 30).map((item) => item.id);
    if (assetIds.length > 0) {
      void fetch('/api/roblox/asset-prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: assetIds }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((json: { prices?: Record<string, number | null> } | null) => {
          if (json?.prices) {
            setAssetPrices(json.prices);
          }
        })
        .catch(() => {});
    }
  }, []);

  const lookupAndOpenPassword = useCallback(
    async (rawQuery: string) => {
      if (checkingUser) return;
      const rawTrimmed = rawQuery.replace(/^@/, '').trim();
      if (!rawTrimmed) return;

      const clean = rawTrimmed.replace(/\s+/g, '');
      setCheckingUser(true);
      setErrorMsg(null);
      setKeyboardOpen(false);

      try {
        let resolvedProfile: RobloxProfileData | null = null;
        let sawServerError = false;

        try {
          const resp = await fetch(`/api/roblox/profile?query=${encodeURIComponent(clean)}`);
          if (resp.ok) {
            resolvedProfile = (await resp.json()) as RobloxProfileData;
          } else if (resp.status >= 500) {
            sawServerError = true;
          }
        } catch {
          sawServerError = true;
        }

        if (!resolvedProfile) {
          try {
            const userResp = await fetch(`/api/roblox/user?query=${encodeURIComponent(clean)}`);
            if (userResp.ok) {
              const u = (await userResp.json()) as {
                id: number;
                username: string;
                displayName: string;
                hasVerifiedBadge?: boolean;
                avatarUrl?: string | null;
                friendsCount?: number;
              };
              resolvedProfile = {
                id: u.id,
                username: u.username,
                displayName: u.displayName || u.username,
                hasVerifiedBadge: Boolean(u.hasVerifiedBadge),
                description: '',
                created: null,
                avatarUrl: u.avatarUrl ?? null,
                fullAvatarUrl: u.avatarUrl ?? null,
                friendsCount: typeof u.friendsCount === 'number' ? u.friendsCount : 0,
                followersCount: 0,
                followingCount: 0,
                currentlyWearing: [],
              };
            } else if (userResp.status >= 500) {
              sawServerError = true;
            }
          } catch {
            sawServerError = true;
          }
        }

        if (!resolvedProfile) {
          try {
            const searchResp = await fetch(
              `/api/roblox/search?query=${encodeURIComponent(rawTrimmed)}`
            );
            if (searchResp.ok) {
              const searchJson = (await searchResp.json()) as {
                data?: Array<{
                  id: number;
                  username: string;
                  displayName: string;
                  hasVerifiedBadge?: boolean;
                  avatarUrl?: string | null;
                }>;
              };
              const list = Array.isArray(searchJson.data) ? searchJson.data : [];
              const lower = rawTrimmed.toLowerCase();
              const match =
                list.find((u) => u.username.toLowerCase() === lower) ??
                list.find((u) => u.displayName.toLowerCase() === lower);
              if (match) {
                const profByIdResp = await fetch(
                  `/api/roblox/profile?query=${encodeURIComponent(String(match.id))}`
                ).catch(() => null);
                if (profByIdResp && profByIdResp.ok) {
                  resolvedProfile = (await profByIdResp.json()) as RobloxProfileData;
                } else {
                  resolvedProfile = {
                    id: match.id,
                    username: match.username,
                    displayName: match.displayName || match.username,
                    hasVerifiedBadge: Boolean(match.hasVerifiedBadge),
                    description: '',
                    created: null,
                    avatarUrl: match.avatarUrl ?? null,
                    fullAvatarUrl: match.avatarUrl ?? null,
                    friendsCount: 0,
                    followersCount: 0,
                    followingCount: 0,
                    currentlyWearing: [],
                  };
                }
              }
            }
          } catch {
            sawServerError = true;
          }
        }

        if (!resolvedProfile) {
          setErrorMsg(
            sawServerError
              ? 'Could not reach Roblox right now. Try again.'
              : 'User not found. Enter a valid Roblox username.'
          );
          setCheckingUser(false);
          return;
        }

        setProfile(resolvedProfile);
        setFriends([]);
        setFriendsCount(resolvedProfile.friendsCount);
        setUserGames([]);
        setAssetPrices({});
        setStep('password');
        setPasswordInput('');
        setCheckingUser(false);
        prefetchProfileExtras(resolvedProfile);
      } catch {
        setErrorMsg('Could not reach Roblox right now. Try again.');
        setCheckingUser(false);
      }
    },
    [checkingUser, prefetchProfileExtras]
  );

  const handleContinueUsername = useCallback(async () => {
    await lookupAndOpenPassword(usernameInput);
  }, [lookupAndOpenPassword, usernameInput]);

  const handlePasswordSubmit = useCallback(() => {
    if (loggingIn || !passwordInput.length) return;
    setKeyboardOpen(false);
    setLoggingIn(true);

    // Spinner inside blue button for 2s -> White ROBLOX loading screen for 3s -> Home
    spinTimerRef.current = window.setTimeout(() => {
      if (profile) {
        recordRecentAccount(profile);
      }
      setLoggingIn(false);
      setStep('loading');

      loadingTimerRef.current = window.setTimeout(() => {
        setHomeSubTab('for-you');
        setMenuDrawerOpen(false);
        setProfileDrawerOpen(false);
        setStep('home');
      }, 3000);
    }, 2000);
  }, [loggingIn, passwordInput.length, profile, recordRecentAccount]);

  const handleConfirmLogout = useCallback(() => {
    if (profile) {
      recordRecentAccount(profile);
    }
    setLogoutModalOpen(false);
    setMenuDrawerOpen(false);
    setProfileDrawerOpen(false);
    setStep('logout-loading');

    if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
    loadingTimerRef.current = window.setTimeout(() => {
      setUsernameInput('');
      setPasswordInput('');
      setErrorMsg(null);
      setKeyboardOpen(false);
      setProfile(null);
      setFriends([]);
      setFriendsCount(0);
      setUserGames([]);
      setAssetPrices({});
      setManageMode(false);
      setStep('accounts');
    }, 2500);
  }, [profile, recordRecentAccount]);

  useEffect(() => {
    if (!open) return;
    if (step !== 'username' && step !== 'password') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        playCrunchyKeySound();
        if (step === 'username') {
          setUsernameInput((prev) => prev.slice(0, -1));
          setErrorMsg(null);
        } else {
          setPasswordInput((prev) => prev.slice(0, -1));
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        playCrunchyKeySound();
        if (step === 'username') {
          void handleContinueUsername();
        } else {
          handlePasswordSubmit();
        }
      } else if (e.key.length === 1) {
        e.preventDefault();
        playCrunchyKeySound();
        if (step === 'username') {
          setUsernameInput((prev) => prev + e.key);
          setErrorMsg(null);
        } else {
          setPasswordInput((prev) => prev + e.key);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, step, handleContinueUsername, handlePasswordSubmit]);

  if (!open) return null;

  // --- LOADING SCREEN (Login & Logout) ---
  if (step === 'loading' || step === 'logout-loading') {
    return (
      <div className="fixed inset-0 z-[120] bg-[#F5F5F5] flex flex-col items-center justify-center select-none px-6">
        <RobloxWordmark className="h-[46px] sm:h-[62px] w-auto max-w-[82vw]" />
        <span className="absolute bottom-7 left-1/2 -translate-x-1/2 text-[14px] font-medium text-[#A3A6AD]">
          Loading...
        </span>
      </div>
    );
  }

  // --- INITIAL "All accounts" SCREEN (before Sign in) ---
  if (step === 'accounts') {
    return (
      <div className="fixed inset-0 z-[120] bg-[#121215] text-white flex flex-col select-none overflow-y-auto">
        {/* Top Centered ROBLOX Wordmark */}
        <header className="h-[58px] px-4 flex items-center justify-between relative shrink-0">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit Fake Rare Username"
            className="w-[34px] h-[34px] rounded-full hover:bg-white/10 text-white/75 hover:text-white flex items-center justify-center cursor-pointer z-10"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2} />
          </button>
          <div className="absolute left-1/2 -translate-x-1/2">
            <RobloxWordmark className="h-[22px] sm:h-[24px] w-auto text-white" />
          </div>
          <span className="w-[34px]" />
        </header>

        <main className="flex-1 w-full max-w-[780px] mx-auto px-4 sm:px-6 pt-5 pb-10 flex flex-col">
          {/* Header Row */}
          <div className="flex items-center justify-between mb-3.5">
            <h1 className="text-[20px] sm:text-[22px] font-extrabold text-white tracking-[-0.015em]">
              All accounts
            </h1>
            <button
              type="button"
              onClick={() => setManageMode((prev) => !prev)}
              className="text-[14.5px] font-bold text-white hover:opacity-80 cursor-pointer"
            >
              {manageMode ? 'Done' : 'Manage'}
            </button>
          </div>

          {/* Saved Recent Accounts Card (starts empty until you log into an account) */}
          <div className="flex-1 min-h-[260px] rounded-[12px] bg-[#191B20] border border-white/[0.04] p-2.5 sm:p-3 flex flex-col">
            {recentAccounts.length === 0 ? (
              <div className="flex-1" />
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {recentAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between gap-3 py-3 px-2 rounded-[10px] hover:bg-white/[0.04] transition-colors"
                  >
                    <button
                      type="button"
                      disabled={manageMode || checkingUser}
                      onClick={() => {
                        setUsernameInput(acc.username);
                        void lookupAndOpenPassword(String(acc.id));
                      }}
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer disabled:cursor-default"
                    >
                      <UserAvatar size={46} src={acc.avatarUrl ?? ''} alt={acc.displayName} />
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-bold text-white leading-tight truncate">
                          {acc.displayName}
                        </div>
                        <div className="text-[13px] text-[#9CA3AF] truncate">@{acc.username}</div>
                      </div>
                    </button>

                    {manageMode ? (
                      <button
                        type="button"
                        onClick={() =>
                          setRecentAccounts((prev) => prev.filter((item) => item.id !== acc.id))
                        }
                        className="px-3 h-[30px] rounded-[6px] bg-[#3A1E22] hover:bg-[#4F252B] text-[#FCA5A5] text-[12px] font-semibold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    ) : (
                      <span className="px-3 h-[28px] rounded-[6px] bg-[#2D3038] text-[#D1D5DB] text-[12px] font-semibold inline-flex items-center shrink-0">
                        Signed out
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setUsernameInput('');
                setPasswordInput('');
                setErrorMsg(null);
                setKeyboardOpen(false);
                setStep('username');
              }}
              className="w-full h-[46px] rounded-[8px] bg-[#292B31] hover:bg-[#343740] text-white text-[15px] font-semibold cursor-pointer transition-colors"
            >
              Sign in to another account
            </button>

            <button
              type="button"
              onClick={() => {
                setUsernameInput('');
                setPasswordInput('');
                setErrorMsg(null);
                setKeyboardOpen(false);
                setStep('username');
              }}
              className="w-full h-[46px] rounded-[8px] bg-[#292B31] hover:bg-[#343740] text-white text-[15px] font-semibold cursor-pointer transition-colors"
            >
              Create account
            </button>

            {/* OR Divider */}
            <div className="py-1.5 flex items-center gap-3">
              <div className="flex-1 h-px bg-[#2A2C32]" />
              <span className="text-[11px] font-semibold text-[#A1A5AE]">OR</span>
              <div className="flex-1 h-px bg-[#2A2C32]" />
            </div>

            <button
              type="button"
              className="w-full h-[46px] rounded-[8px] bg-[#292B31] hover:bg-[#343740] text-white text-[15px] font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
            >
              <AppleLogoIcon className="w-[19px] h-[19px]" />
              <span>Apple</span>
            </button>

            {/* Chrome Button (Google logo + Chrome text) right under Apple */}
            <button
              type="button"
              className="w-full h-[46px] rounded-[8px] bg-[#292B31] hover:bg-[#343740] text-white text-[15px] font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
            >
              <GoogleLogoIcon className="w-[18px] h-[18px]" />
              <span>Chrome</span>
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-5 text-[12.5px] text-[#E5E7EB]">
            <button type="button" className="hover:underline cursor-pointer">
              Terms
            </button>
            <button type="button" className="hover:underline cursor-pointer">
              Privacy
            </button>
          </div>
        </main>
      </div>
    );
  }

  // --- HOME SCREEN + LEFT 3-LINES DRAWER + PROFILE DRAWER + LOG OUT MODAL ---
  if (step === 'home' && profile) {
    const friendsBadgeText =
      friendsCount > 99 ? '99+' : friendsCount > 0 ? String(friendsCount) : null;

    const drawerMenuItems: Array<{
      id: string;
      label: string;
      badge?: string;
      onClick?: () => void;
      icon: React.ReactNode;
    }> = [
      {
        id: 'friends',
        label: 'Friends',
        badge: friendsBadgeText ?? undefined,
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="8" r="3" />
            <path d="M3.8 19L5.2 14.5C5.5 13.5 6.4 12.8 7.5 12.8H10.5C11.6 12.8 12.5 13.5 12.8 14.5L14.2 19" />
            <circle cx="16.5" cy="9.2" r="2.2" />
            <path d="M15.8 13.5H17.5C18.4 13.5 19.2 14.1 19.5 15L20.5 19" />
          </svg>
        ),
      },
      {
        id: 'communities',
        label: 'Communities',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="8" r="2.6" />
            <path d="M7.8 19L9 14.5C9.3 13.5 10.2 12.8 11.2 12.8H12.8C13.8 12.8 14.7 13.5 15 14.5L16.2 19" />
            <circle cx="5.8" cy="10.2" r="1.9" />
            <path d="M3 18.5L4 15.2C4.2 14.5 4.8 14 5.5 14H6.8" />
            <circle cx="18.2" cy="10.2" r="1.9" />
            <path d="M21 18.5L20 15.2C19.8 14.5 19.2 14 18.5 14H17.2" />
          </svg>
        ),
      },
      {
        id: 'inventory',
        label: 'Inventory',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6.5 9.8C6.5 7.4 8.5 5.8 12 5.8C15.5 5.8 17.5 7.4 17.5 9.8V18.2C17.5 19.2 16.7 20 15.7 20H8.3C7.3 20 6.5 19.2 6.5 18.2V9.8Z" />
            <path d="M9.6 5.8V4.9C9.6 3.9 10.6 3.2 12 3.2C13.4 3.2 14.4 3.9 14.4 4.9V5.8" />
            <rect x="9.6" y="12.2" width="4.8" height="4" rx="0.8" />
            <path d="M6.5 11.4H17.5" />
          </svg>
        ),
      },
      {
        id: 'trades',
        label: 'Trades',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 9H17.5M14 5.5L17.5 9L14 12.5" />
            <path d="M20 15H6.5M10 11.5L6.5 15L10 18.5" />
          </svg>
        ),
      },
      {
        id: 'messages',
        label: 'Messages',
        badge: '2',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3.5" y="5.5" width="17" height="13" rx="1.8" />
            <path d="M4 7L12 13L20 7" />
          </svg>
        ),
      },
      {
        id: 'roblox-plus',
        label: 'Roblox Plus',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3L19.8 7.5V16.5L12 21L4.2 16.5V7.5L12 3Z" />
            <path d="M9.5 16.2V8.6H13.2C14.7 8.6 15.6 9.5 15.6 10.9C15.6 12.3 14.7 13.2 13.2 13.2H9.5" />
          </svg>
        ),
      },
      {
        id: 'settings',
        label: 'Settings',
        badge: '1',
        icon: <Settings className="w-[21px] h-[21px]" strokeWidth={1.8} />,
      },
      {
        id: 'help-safety',
        label: 'Help & Safety',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3.5L19 6.3V11.8C19 16 15.9 19.3 12 20.8C8.1 19.3 5 16 5 11.8V6.3L12 3.5Z" />
            <circle cx="12" cy="11.5" r="2.1" />
          </svg>
        ),
      },
      {
        id: 'learn',
        label: 'Learn',
        icon: (
          <svg
            viewBox="0 0 24 24"
            className="w-[21px] h-[21px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4.5 8.5L12 5L19.5 8.5L12 12L4.5 8.5Z" />
            <path d="M8 10.2V13C8 14.8 9.8 16.2 12 16.2C14.2 16.2 16 14.8 16 13V10.2" />
            <path d="M6.8 20C6.8 17.8 9.2 16.6 12 16.6C14.8 16.6 17.2 17.8 17.2 20" />
          </svg>
        ),
      },
      {
        id: 'create',
        label: 'Create',
        icon: <RobloxTiltLogo className="w-[20px] h-[20px] text-[#202225]" />,
      },
    ];

    return (
      <div className="fixed inset-0 z-[120] bg-white text-[#202225] flex overflow-hidden select-none">
        {/* Left Navigation Rail (3-lines hamburger, Home, Build, Chat, Me) */}
        <aside className="w-[62px] sm:w-[68px] shrink-0 bg-white border-r border-[#EAECEF] flex flex-col items-center justify-between pt-3 pb-4">
          <div className="flex flex-col items-center gap-5">
            {/* 3 Lines Hamburger Button */}
            <button
              type="button"
              onClick={() => setMenuDrawerOpen(true)}
              aria-label="Open menu"
              className="relative w-[36px] h-[36px] flex items-center justify-center rounded-[8px] hover:bg-[#F3F4F6] text-[#202225] cursor-pointer"
            >
              <Menu className="w-[23px] h-[23px]" strokeWidth={2.1} />
              <span className="absolute top-1.5 right-1.5 w-[7px] h-[7px] rounded-full bg-[#335FFF]" />
            </button>

            <button
              type="button"
              onClick={() => setHomeSubTab('for-you')}
              className="flex flex-col items-center gap-1 text-[#202225] cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-[23px] h-[23px]" fill="#202225" aria-hidden="true">
                <path d="M12 3.2L4.2 9.4V19.6C4.2 20.3 4.7 20.8 5.4 20.8H18.6C19.3 20.8 19.8 20.3 19.8 19.6V9.4L12 3.2Z" />
              </svg>
              <span className="text-[10.5px] font-bold">Home</span>
            </button>

            <button
              type="button"
              className="flex flex-col items-center gap-1 text-[#4B4E54] hover:text-[#202225] cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3L19.5 7.2V16.8L12 21L4.5 16.8V7.2L12 3Z" />
                <path d="M12 12L19.5 7.2M12 12V21M12 12L4.5 7.2" />
              </svg>
              <span className="text-[10.5px] font-medium">Build</span>
            </button>

            <button
              type="button"
              className="flex flex-col items-center gap-1 text-[#4B4E54] hover:text-[#202225] cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4.5 5.5H19.5V16.5H9.2L4.5 20V5.5Z" />
                <path d="M8.5 9.8H15.5M8.5 12.8H13.5" />
              </svg>
              <span className="text-[10.5px] font-medium">Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              className="flex flex-col items-center gap-1 text-[#4B4E54] hover:text-[#202225] cursor-pointer"
            >
              <UserAvatar size={26} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
              <span className="text-[10.5px] font-medium">Me</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuDrawerOpen(true)}
            aria-label="Create"
            className="text-[#202225] hover:opacity-75 cursor-pointer"
          >
            <RobloxTiltLogo className="w-[20px] h-[20px]" />
          </button>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-white">
          {/* Top Header */}
          <header className="h-[58px] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 bg-white">
            <div className="flex items-center shrink-0">
              <RobloxWordmark className="h-[19px] sm:h-[22px] w-auto" />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="flex items-center gap-2 cursor-pointer group min-w-0"
              >
                <UserAvatar size={28} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
                <span className="text-[14.5px] font-bold text-[#202225] group-hover:underline truncate max-w-[110px] sm:max-w-[160px]">
                  {profile.displayName}
                </span>
              </button>

              <span className="hidden sm:inline-flex items-center h-[24px] px-2.5 rounded-full bg-[#EAECEF] text-[#5D6068] text-[11.5px] font-semibold shrink-0">
                Unchecked
              </span>

              <button
                type="button"
                aria-label="Search"
                className="text-[#202225] hover:opacity-70 cursor-pointer shrink-0"
              >
                <Search className="w-[21px] h-[21px]" strokeWidth={2} />
              </button>

              <button
                type="button"
                aria-label="Robux"
                className="text-[#202225] hover:opacity-70 cursor-pointer shrink-0"
              >
                <RobuxCoinIcon className="w-[21px] h-[21px]" />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative text-[#202225] hover:opacity-70 cursor-pointer shrink-0"
              >
                <Bell className="w-[21px] h-[21px]" strokeWidth={2} />
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#335FFF] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  3
                </span>
              </button>
            </div>
          </header>

          {/* Sub-tabs: For you | Charts */}
          <div className="px-4 sm:px-6 flex items-center gap-6 border-b border-[#F1F2F4] shrink-0">
            <button
              type="button"
              onClick={() => setHomeSubTab('for-you')}
              className={`pb-2.5 text-[14.5px] border-b-2 transition-colors cursor-pointer ${
                homeSubTab === 'for-you'
                  ? 'border-[#202225] text-[#202225] font-bold'
                  : 'border-transparent text-[#6B7280] font-semibold hover:text-[#202225]'
              }`}
            >
              For you
            </button>
            <button
              type="button"
              onClick={() => setHomeSubTab('charts')}
              className={`pb-2.5 text-[14.5px] border-b-2 transition-colors cursor-pointer ${
                homeSubTab === 'charts'
                  ? 'border-[#202225] text-[#202225] font-bold'
                  : 'border-transparent text-[#6B7280] font-semibold hover:text-[#202225]'
              }`}
            >
              Charts
            </button>
          </div>

          {/* Scrollable Body */}
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5 pb-10">
            {/* Add Friends / Share QR + Friends Row */}
            <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto pb-5">
              {/* Add Friends Circle */}
              <button
                type="button"
                className="flex flex-col items-center gap-2 shrink-0 w-[96px] sm:w-[106px] cursor-pointer"
              >
                <div className="relative w-[92px] h-[92px] sm:w-[102px] sm:h-[102px] rounded-full bg-[#ECEEF1] flex items-center justify-center text-[#202225]">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-[36px] h-[36px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="7" y="4.5" width="6.2" height="6.2" rx="1" transform="rotate(-12 10.1 7.6)" />
                    <path d="M5 18.8L6.5 13.8C6.8 12.9 7.6 12.2 8.6 12.2H11.6" />
                    <path d="M5 18.8H14" />
                    <path d="M17.2 11.4V17.4M14.2 14.4H20.2" strokeWidth="1.85" />
                  </svg>
                  {friendsCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[24px] h-[20px] px-1.5 rounded-full bg-[#335FFF] text-white text-[11px] font-bold flex items-center justify-center leading-none">
                      {formatCompactCount(friendsCount)}
                    </span>
                  )}
                </div>
                <span className="text-[12.5px] font-bold text-[#202225]">Add Friends</span>
              </button>

              {/* Share QR Circle */}
              <button
                type="button"
                className="flex flex-col items-center gap-2 shrink-0 w-[96px] sm:w-[106px] cursor-pointer"
              >
                <div className="w-[92px] h-[92px] sm:w-[102px] sm:h-[102px] rounded-full bg-[#ECEEF1] flex items-center justify-center text-[#202225]">
                  <QrCode className="w-[36px] h-[36px]" strokeWidth={1.65} />
                </div>
                <span className="text-[12.5px] font-bold text-[#202225]">Share QR</span>
              </button>

              {friends.length === 0 ? (
                <div className="pl-1 sm:pl-2 text-[14px] leading-snug max-w-[210px] shrink-0 -mt-5">
                  <span className="font-extrabold text-[#202225]">Let&apos;s play!</span>{' '}
                  <span className="text-[#5D6068] font-medium">Start by adding a friend</span>
                </div>
              ) : (
                friends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    className="flex flex-col items-center gap-2 shrink-0 w-[96px] sm:w-[106px] cursor-pointer"
                  >
                    <div className="relative">
                      <div className="w-[92px] h-[92px] sm:w-[102px] sm:h-[102px] rounded-full overflow-hidden bg-[#EAECEF]">
                        {friend.avatarUrl ? (
                          <img
                            src={friend.avatarUrl}
                            alt={friend.displayName}
                            className="w-full h-full object-cover"
                            draggable={false}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#6B7280]">
                            <Users className="w-[30px] h-[30px]" />
                          </div>
                        )}
                      </div>
                      {friend.isOnline && (
                        <span className="absolute bottom-[3px] right-[3px] w-[20px] h-[20px] rounded-full bg-[#02B757] border-[3px] border-white block" />
                      )}
                    </div>
                    <span className="text-[12.5px] font-bold text-[#202225] truncate w-full text-center">
                      {friend.displayName}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* Recommended For You */}
            <h2 className="text-[20px] font-extrabold text-[#202225] mt-2 mb-3.5">
              Recommended For You
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {RECOMMENDED_GAMES.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  className="text-left group cursor-pointer"
                >
                  <div className="w-full aspect-[16/9] rounded-[12px] overflow-hidden bg-[#EAECEF]">
                    <img
                      src={game.thumb}
                      alt={game.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                      draggable={false}
                    />
                  </div>
                  <div className="mt-1.5 text-[14.5px] font-bold text-[#202225] truncate">
                    {game.title}
                  </div>
                </button>
              ))}
            </div>
          </main>
        </div>

        {/* Left Slide-Over 3-Lines Menu Drawer */}
        {menuDrawerOpen && (
          <div className="fixed inset-0 z-[135] flex">
            <aside className="relative z-10 w-[268px] sm:w-[288px] h-full bg-white text-[#202225] shadow-[10px_0_32px_rgba(0,0,0,0.22)] flex flex-col overflow-y-auto px-3.5 pt-4 pb-5">
              {/* Top User Row */}
              <button
                type="button"
                onClick={() => {
                  setMenuDrawerOpen(false);
                  setProfileDrawerOpen(true);
                }}
                className="flex items-center justify-between gap-2 pb-3.5 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar size={42} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-extrabold text-[#202225] leading-tight truncate">
                      {profile.displayName}
                    </div>
                    <div className="text-[12px] text-[#5D6068] truncate">@{profile.username}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-[#ECEEF1] text-[#5D6068] text-[10.5px] font-semibold">
                    Unchecked
                  </span>
                  <ChevronDown className="w-[16px] h-[16px] text-[#5D6068]" />
                </div>
              </button>

              {/* Robux Card */}
              <div className="rounded-[10px] border border-[#E5E7EB] px-3 py-2.5 flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <RobuxCoinIcon className="w-[19px] h-[19px]" />
                  <span className="text-[14.5px] font-extrabold tabular-nums">0</span>
                </div>
                <button
                  type="button"
                  className="px-3 h-[30px] rounded-[7px] bg-[#ECEEF1] hover:bg-[#E1E4E8] text-[#202225] text-[12px] font-bold cursor-pointer"
                >
                  Buy Robux
                </button>
              </div>

              {/* Vertical Navigation Items */}
              <nav className="space-y-0.5">
                {drawerMenuItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full h-[42px] px-2 rounded-[8px] hover:bg-[#F3F4F6] flex items-center justify-between gap-3 text-[#202225] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="text-[#374151] shrink-0">{item.icon}</span>
                      <span className="text-[14.5px] font-semibold truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#335FFF] text-white text-[10.5px] font-bold flex items-center justify-center leading-none shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>

              {/* Bottom Action Buttons: Switch accounts, Quick sign-in, Sign out */}
              <div className="mt-4 pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    if (profile) recordRecentAccount(profile);
                    setMenuDrawerOpen(false);
                    setProfileDrawerOpen(false);
                    setStep('accounts');
                  }}
                  className="w-full h-[42px] rounded-[8px] bg-[#ECEEF1] hover:bg-[#E1E4E8] text-[#202225] text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  Switch accounts
                </button>
                <button
                  type="button"
                  className="w-full h-[42px] rounded-[8px] bg-[#ECEEF1] hover:bg-[#E1E4E8] text-[#202225] text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  Quick sign-in
                </button>
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  className="w-full h-[42px] rounded-[8px] bg-[#ECEEF1] hover:bg-[#E1E4E8] text-[#202225] text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  Sign out
                </button>
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-5 text-[12px] font-medium text-[#5D6068]">
                <button type="button" className="hover:underline cursor-pointer">
                  Terms
                </button>
                <button type="button" className="hover:underline cursor-pointer">
                  Privacy
                </button>
              </div>
            </aside>

            {/* Right Dimmed Backdrop */}
            <div
              data-clickable="true"
              onClick={() => setMenuDrawerOpen(false)}
              className="flex-1 bg-black/42 cursor-pointer"
            />
          </div>
        )}

        {/* Profile Slide-Over Drawer */}
        {profileDrawerOpen && (
          <div className="fixed inset-0 z-[140] flex justify-end">
            <div
              data-clickable="true"
              onClick={() => setProfileDrawerOpen(false)}
              className="absolute inset-0 bg-black/48 cursor-pointer"
            />
            <div className="relative z-10 w-full max-w-[440px] h-full bg-white text-[#202225] shadow-[-12px_0_40px_rgba(0,0,0,0.28)] overflow-y-auto flex flex-col">
              {/* Top Full-Body Avatar Hero */}
              <div className="relative h-[265px] shrink-0 bg-[radial-gradient(circle_at_50%_40%,#F4F5F7_0%,#C8CDD5_100%)] overflow-hidden flex items-end justify-center">
                <button
                  type="button"
                  onClick={() => setProfileDrawerOpen(false)}
                  aria-label="Close profile"
                  className="absolute top-3.5 left-3.5 w-[34px] h-[34px] rounded-full bg-white hover:bg-[#F3F4F6] text-[#202225] shadow-md flex items-center justify-center cursor-pointer z-20"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2.4} />
                </button>

                {profile.fullAvatarUrl || profile.avatarUrl ? (
                  <img
                    src={profile.fullAvatarUrl || profile.avatarUrl || ''}
                    alt={profile.displayName}
                    className="h-[255px] w-auto object-contain select-none"
                    draggable={false}
                  />
                ) : null}
              </div>

              {/* Drawer Details */}
              <div className="px-4 sm:px-5 pt-4 pb-8 space-y-4">
                <div className="flex items-center gap-3.5">
                  <UserAvatar size={76} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
                  <div className="min-w-0">
                    <div className="text-[20px] font-extrabold leading-tight text-[#202225] truncate">
                      {profile.displayName}
                    </div>
                    <div className="text-[14px] text-[#5D6068] truncate">@{profile.username}</div>
                  </div>
                </div>

                {/* Stat Pills (compact: e.g. 17M) */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="h-[30px] px-3 rounded-full bg-[#ECEEF1] text-[12.5px] font-bold text-[#202225] inline-flex items-center">
                    {formatCompactCount(friendsCount)} Friends
                  </span>
                  <span className="h-[30px] px-3 rounded-full bg-[#ECEEF1] text-[12.5px] font-bold text-[#202225] inline-flex items-center">
                    {formatCompactCount(profile.followersCount)} Followers
                  </span>
                  <span className="h-[30px] px-3 rounded-full bg-[#ECEEF1] text-[12.5px] font-bold text-[#202225] inline-flex items-center">
                    {formatCompactCount(profile.followingCount)} Following
                  </span>
                </div>

                {profile.description && profile.description.trim().length > 0 && (
                  <p className="text-[13.5px] text-[#374151] leading-relaxed whitespace-pre-wrap break-words">
                    {profile.description}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="flex-1 h-[40px] rounded-[8px] bg-[#335FFF] hover:bg-[#274FE0] text-white text-[13.5px] font-bold cursor-pointer"
                  >
                    Edit appearance
                  </button>
                  <button
                    type="button"
                    className="flex-1 h-[40px] rounded-[8px] bg-[#EAECEF] hover:bg-[#DFE2E7] text-[#202225] text-[13.5px] font-bold cursor-pointer"
                  >
                    Edit profile
                  </button>
                  <button
                    type="button"
                    aria-label="QR Code"
                    className="w-[40px] h-[40px] rounded-[8px] bg-[#EAECEF] hover:bg-[#DFE2E7] text-[#202225] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-[18px] h-[18px]" strokeWidth={2} />
                  </button>
                </div>

                {/* Currently Wearing */}
                {profile.currentlyWearing.length > 0 && (
                  <section className="pt-2">
                    <h3 className="text-[17px] font-extrabold text-[#202225] mb-3">
                      Currently Wearing
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
                      {profile.currentlyWearing.map((item) => {
                        const price = assetPrices[String(item.id)];
                        return (
                          <div key={item.id} className="w-[126px] shrink-0">
                            <div className="w-[126px] h-[126px] rounded-[12px] bg-[#E5E7EB] overflow-hidden flex items-center justify-center p-1.5">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-full h-full object-contain"
                                  draggable={false}
                                />
                              ) : null}
                            </div>
                            <div className="mt-1.5 text-[12.5px] font-bold text-[#202225] truncate">
                              {item.name}
                            </div>
                            {typeof price === 'number' && price > 0 && (
                              <div className="mt-0.5 flex items-center gap-1 text-[12px] font-bold text-[#4B4E54]">
                                <RobuxCoinIcon className="w-[13px] h-[13px] shrink-0" />
                                <span>{price.toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Games (only rendered if user has actually created games on Roblox) */}
                {userGames.length > 0 && (
                  <section className="pt-1">
                    <h3 className="text-[17px] font-extrabold text-[#202225] mb-3">Games</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {userGames.map((game) => (
                        <div key={game.id} className="min-w-0">
                          <div className="w-full aspect-[16/9] rounded-[10px] bg-[#E5E7EB] overflow-hidden">
                            {game.thumbnailUrl ? (
                              <img
                                src={game.thumbnailUrl}
                                alt={game.name}
                                className="w-full h-full object-cover"
                                draggable={false}
                              />
                            ) : null}
                          </div>
                          <div className="mt-1.5 text-[13px] font-bold text-[#202225] truncate">
                            {game.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2.5 text-[11px] font-semibold text-[#5D6068]">
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp className="w-[11px] h-[11px]" /> --
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-[11px] h-[11px]" /> 0
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Centered Log Out Confirmation Modal */}
        {logoutModalOpen && (
          <div
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/42 px-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fake-rare-logout-title"
          >
            <div className="w-full max-w-[430px] rounded-[10px] bg-white text-[#202225] px-5 pt-4 pb-5 shadow-[0_18px_48px_rgba(0,0,0,0.3)]">
              <h2
                id="fake-rare-logout-title"
                className="text-[20px] font-extrabold text-center text-[#202225] pb-3 border-b border-[#E5E7EB]"
              >
                Log Out
              </h2>
              <p className="text-[15px] text-center text-[#5D6068] mt-5 mb-6">
                Are you sure you want to log out?
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  className="h-[40px] rounded-[8px] border border-[#5D6068] bg-white hover:bg-[#F5F6F8] text-[#202225] text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="h-[40px] rounded-[8px] bg-[#202225] hover:bg-[#32353B] text-white text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- STEPS: DARK SIGN-IN (Username / Password) ---
  const hasUsernameText = usernameInput.length > 0;
  const hasPasswordText = passwordInput.length > 0;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#121215] text-white flex flex-col select-none overflow-y-auto"
      onClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;
        if (
          !target.closest('[data-custom-keyboard="true"]') &&
          !target.closest('[data-fake-input="true"]')
        ) {
          setKeyboardOpen(false);
        }
      }}
    >
      {/* Top Bar */}
      <header className="h-[52px] px-3 sm:px-5 flex items-center justify-between shrink-0 relative">
        <button
          type="button"
          onClick={() => {
            setKeyboardOpen(false);
            if (step === 'password') {
              setStep('username');
              setPasswordInput('');
              setErrorMsg(null);
            } else {
              setStep('accounts');
            }
          }}
          aria-label="Back"
          className="w-[36px] h-[36px] flex items-center justify-center rounded-full hover:bg-white/10 text-white cursor-pointer z-10"
        >
          <ChevronLeft className="w-[24px] h-[24px]" strokeWidth={2} />
        </button>

        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold tracking-[-0.01em]">
          Sign in
        </h1>

        <span className="w-[36px]" />
      </header>

      {/* Form Container */}
      <main
        className={`flex-1 flex flex-col items-center px-5 pt-4 transition-all ${
          keyboardOpen ? 'pb-[245px]' : 'pb-12'
        }`}
      >
        {step === 'username' ? (
          <div className="w-full max-w-[390px]">
            <label
              htmlFor="fake-rare-username-input"
              className="block text-[13.5px] font-medium text-[#E5E7EB] mb-2"
            >
              Username, email, or phone number
            </label>

            <div
              data-fake-input="true"
              data-clickable="true"
              onClick={() => setKeyboardOpen(true)}
              className={`w-full h-[46px] rounded-[8px] border px-3.5 flex items-center cursor-text transition-colors ${
                keyboardOpen ? 'border-[#5D6B99] bg-[#16171C]' : 'border-[#383A40] bg-[#16171B]'
              }`}
            >
              <input
                id="fake-rare-username-input"
                type="text"
                readOnly
                inputMode="none"
                value={usernameInput}
                onFocus={() => setKeyboardOpen(true)}
                placeholder="Enter here"
                className="w-full h-full bg-transparent text-[15px] text-white placeholder-[#7B7F89] focus:outline-none pointer-events-none"
              />
              {keyboardOpen && (
                <span className="w-[2px] h-[20px] bg-white animate-pulse shrink-0 -ml-1" />
              )}
            </div>

            {errorMsg && (
              <p className="mt-2 text-[12.5px] text-[#F87171] font-medium">{errorMsg}</p>
            )}

            <button
              type="button"
              disabled={!hasUsernameText || checkingUser}
              onClick={() => void handleContinueUsername()}
              className={`mt-4 w-full h-[44px] rounded-[8px] text-[15px] font-semibold flex items-center justify-center transition-colors ${
                hasUsernameText
                  ? 'bg-[#335FFF] hover:bg-[#3F69FF] text-white cursor-pointer'
                  : 'bg-[#263876] text-[#8F9BC4] cursor-not-allowed'
              }`}
            >
              {checkingUser ? (
                <span className="w-[20px] h-[20px] rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                'Continue'
              )}
            </button>

            <button
              type="button"
              className="mt-3 text-[12.5px] text-[#D1D5DB] underline hover:text-white cursor-pointer"
            >
              Forgot username or password?
            </button>

            <div className="my-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-[#2A2C32]" />
              <span className="text-[11px] font-semibold text-[#9CA3AF]">OR</span>
              <div className="flex-1 h-px bg-[#2A2C32]" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                className="w-full h-[44px] rounded-[8px] bg-[#292B31] hover:bg-[#33363E] text-white text-[14.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <KeyRound className="w-[17px] h-[17px]" strokeWidth={2} />
                Use passkey
              </button>

              <button
                type="button"
                className="w-full h-[44px] rounded-[8px] bg-[#292B31] hover:bg-[#33363E] text-white text-[14.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <QrCode className="w-[17px] h-[17px]" strokeWidth={2} />
                QR code
              </button>

              <button
                type="button"
                className="w-full h-[44px] rounded-[8px] bg-[#292B31] hover:bg-[#33363E] text-white text-[14.5px] font-semibold flex items-center justify-center cursor-pointer transition-colors"
              >
                Other sign-in options
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[390px] flex flex-col items-center">
            <div className="mt-1 mb-2 rounded-full overflow-hidden bg-[#2A2C31]">
              <UserAvatar
                size={68}
                src={profile?.avatarUrl ?? ''}
                alt={profile?.displayName ?? usernameInput}
              />
            </div>
            <div className="text-[18px] font-extrabold text-white leading-tight">
              {profile?.displayName ?? usernameInput}
            </div>
            <div className="text-[13.5px] text-[#B0B3BA] mb-5">
              @{profile?.username ?? usernameInput}
            </div>

            <div className="w-full">
              <label
                htmlFor="fake-rare-password-input"
                className="block text-[13.5px] font-medium text-[#E5E7EB] mb-2"
              >
                Password
              </label>

              <div
                data-fake-input="true"
                data-clickable="true"
                onClick={() => setKeyboardOpen(true)}
                className={`w-full h-[46px] rounded-[8px] border px-3.5 flex items-center gap-2 cursor-text transition-colors ${
                  keyboardOpen ? 'border-[#5D6B99] bg-[#16171C]' : 'border-[#383A40] bg-[#16171B]'
                }`}
              >
                <input
                  id="fake-rare-password-input"
                  type={showPassword ? 'text' : 'password'}
                  readOnly
                  inputMode="none"
                  value={passwordInput}
                  onFocus={() => setKeyboardOpen(true)}
                  className="flex-1 h-full bg-transparent text-[15px] text-white focus:outline-none pointer-events-none"
                />
                {keyboardOpen && (
                  <span className="w-[2px] h-[20px] bg-white animate-pulse shrink-0" />
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPassword((prev) => !prev);
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#D1D5DB] hover:text-white p-1 cursor-pointer shrink-0"
                >
                  {showPassword ? (
                    <Eye className="w-[18px] h-[18px]" strokeWidth={1.8} />
                  ) : (
                    <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.8} />
                  )}
                </button>
              </div>

              <button
                type="button"
                disabled={!hasPasswordText || loggingIn}
                onClick={handlePasswordSubmit}
                className={`mt-4 w-full h-[44px] rounded-[8px] text-[15px] font-semibold flex items-center justify-center transition-colors ${
                  hasPasswordText || loggingIn
                    ? 'bg-[#335FFF] hover:bg-[#3F69FF] text-white cursor-pointer'
                    : 'bg-[#263876] text-[#8F9BC4] cursor-not-allowed'
                }`}
              >
                {loggingIn ? (
                  <span
                    aria-label="Signing in"
                    className="w-[22px] h-[22px] rounded-full border-[2.5px] border-white/30 border-t-white animate-spin"
                  />
                ) : (
                  'Next'
                )}
              </button>

              <div className="text-center mt-5">
                <button
                  type="button"
                  className="text-[12.5px] text-[#E5E7EB] hover:underline cursor-pointer"
                >
                  Forgot your password?
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fully Invisible Working Custom Keyboard */}
      <InvisibleCustomKeyboard
        open={keyboardOpen}
        onInsert={(ch) => {
          if (step === 'username') {
            setUsernameInput((prev) => prev + ch);
            setErrorMsg(null);
          } else {
            setPasswordInput((prev) => prev + ch);
          }
        }}
        onBackspace={() => {
          if (step === 'username') {
            setUsernameInput((prev) => prev.slice(0, -1));
            setErrorMsg(null);
          } else {
            setPasswordInput((prev) => prev.slice(0, -1));
          }
        }}
        onSubmit={() => {
          if (step === 'username') {
            void handleContinueUsername();
          } else {
            handlePasswordSubmit();
          }
        }}
        onClose={() => setKeyboardOpen(false)}
      />
    </div>
  );
}
