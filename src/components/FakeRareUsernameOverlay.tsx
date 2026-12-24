import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Delete,
  Eye,
  EyeOff,
  KeyRound,
  Mic,
  QrCode,
  Search,
  Settings,
  Smile,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import { RobloxSelectBadge, RobloxWordmark, RobuxCoinIcon, UserAvatar } from './RobloxIcons';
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

interface FakeRareUsernameOverlayProps {
  open: boolean;
  onExit: () => void;
}

type FakeRareStep = 'username' | 'password' | 'loading' | 'home';

const RECOMMENDED_GAMES = [
  { id: 'rec-1', title: 'RIVALS', thumb: '/assets/ui/login-tiles/3365661357.png' },
  { id: 'rec-2', title: 'Adopt Me!', thumb: '/assets/ui/login-tiles/383310974.png' },
  { id: 'rec-3', title: 'Brookhaven RP', thumb: '/assets/ui/login-tiles/4777817887.png' },
  { id: 'rec-4', title: 'BedWars', thumb: '/assets/ui/login-tiles/2619619496.png' },
];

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

  // Limiter/compressor so it sounds loud and punchy without harsh clipping
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-10, now);
  comp.knee.setValueAtTime(12, now);
  comp.ratio.setValueAtTime(6, now);
  comp.attack.setValueAtTime(0.001, now);
  comp.release.setValueAtTime(0.06, now);
  comp.connect(ctx.destination);

  // 1. Sharp crunchy click transient (bandpass noise burst)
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

  // 2. High crisp mechanical leaf crunch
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

  // 3. Loud bottom-out woody thock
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

// --- Custom See-Through Keyboard (Exact order from reference screenshot) ---
const ALPHA_ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ALPHA_ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const ALPHA_ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

const SYM_ROW_1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const SYM_ROW_2 = ['@', '#', '£', '_', '&', '-', '+', '(', ')', '/'];
const SYM_ROW_3 = ['*', '"', "'", ':', ';', '!', '?'];

function SeeThroughKeyboard({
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
        {/* Row 1: q w e r t y u i o p */}
        <div className="grid grid-cols-10 gap-[5px] sm:gap-[6px]">
          {row1.map((k) => {
            const label = !numbersMode && shifted ? k.toUpperCase() : k;
            return (
              <button
                key={k}
                type="button"
                data-crunchy-key="true"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChar(k)}
                className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 2: a s d f g h j k l */}
        <div
          className={`grid gap-[5px] sm:gap-[6px] ${
            numbersMode ? 'grid-cols-10' : 'grid-cols-9 px-[4.8%]'
          }`}
        >
          {row2.map((k) => {
            const label = !numbersMode && shifted ? k.toUpperCase() : k;
            return (
              <button
                key={k}
                type="button"
                data-crunchy-key="true"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChar(k)}
                className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 3: Shift | z x c v b n m | Backspace */}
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
            className={`${keyBaseClass} w-[13.5%] h-[44px] sm:h-[48px] shrink-0 ${
              shifted && !numbersMode ? '!bg-white/36 !border-white/45' : ''
            }`}
          >
            {numbersMode ? (
              <span className="text-[13px] font-semibold">=\\&lt;</span>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-[21px] h-[21px]"
                fill={shifted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4L4.5 12H9V19H15V12H19.5L12 4Z" />
              </svg>
            )}
          </button>

          <div className="flex-1 grid grid-cols-7 gap-[5px] sm:gap-[6px]">
            {row3.map((k) => {
              const label = !numbersMode && shifted ? k.toUpperCase() : k;
              return (
                <button
                  key={k}
                  type="button"
                  data-crunchy-key="true"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleChar(k)}
                  className={`${keyBaseClass} h-[44px] sm:h-[48px] text-[19px] font-medium`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            aria-label="Backspace"
            className={`${keyBaseClass} w-[13.5%] h-[44px] sm:h-[48px] shrink-0`}
          >
            <Delete className="w-[21px] h-[21px]" strokeWidth={1.9} />
          </button>
        </div>

        {/* Row 4: 123 | Smiley | Mic/, | < English (UK) > | ,!?/. | Checkmark */}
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
            <Smile className="w-[20px] h-[20px]" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(',')}
            aria-label="Comma"
            className={`${keyBaseClass} w-[9.5%] h-[44px] sm:h-[48px] flex-col leading-none shrink-0 gap-0.5`}
          >
            <Mic className="w-[12px] h-[12px] opacity-85" strokeWidth={2} />
            <span className="text-[15px] font-medium">,</span>
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(' ')}
            aria-label="Space"
            className={`${keyBaseClass} flex-1 h-[44px] sm:h-[48px] px-2.5 justify-between text-[14px] font-medium`}
          >
            <ChevronLeft className="w-[15px] h-[15px] opacity-70" />
            <span className="truncate">English (UK)</span>
            <ChevronRight className="w-[15px] h-[15px] opacity-70" />
          </button>

          <button
            type="button"
            data-crunchy-key="true"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert('.')}
            aria-label="Period"
            className={`${keyBaseClass} w-[9.5%] h-[44px] sm:h-[48px] flex-col leading-none shrink-0 gap-0.5`}
          >
            <span className="text-[10px] opacity-80">,!?</span>
            <span className="text-[15px] font-medium">.</span>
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
            <Check className="w-[21px] h-[21px]" strokeWidth={2.3} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function FakeRareUsernameOverlay({ open, onExit }: FakeRareUsernameOverlayProps) {
  const [step, setStep] = useState<FakeRareStep>('username');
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
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [homeTab, setHomeTab] = useState<'home' | 'more'>('home');
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const spinTimerRef = useRef<number | null>(null);
  const loadingTimerRef = useRef<number | null>(null);

  // Reset state whenever opened
  useEffect(() => {
    if (open) {
      setStep('username');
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
      setProfileDrawerOpen(false);
      setHomeTab('home');
      setLogoutModalOpen(false);
    } else {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
    }
  }, [open]);

  // Clean up timers on unmount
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

  // Allow physical desktop keyboard input seamlessly while blocking native mobile keyboard
  const handleContinueUsername = useCallback(async () => {
    if (checkingUser) return;
    const rawTrimmed = usernameInput.replace(/^@/, '').trim();
    if (!rawTrimmed) return;

    const clean = rawTrimmed.replace(/\s+/g, '');
    setCheckingUser(true);
    setErrorMsg(null);
    setKeyboardOpen(false);

    try {
      let resolvedProfile: RobloxProfileData | null = null;
      let sawServerError = false;

      // 1) Try exact profile endpoint first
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

      // 2) Fallback to /api/roblox/user if /profile failed (e.g. route mismatch or transient error)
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

      // 3) Fallback to /api/roblox/search (supports display names or slight casing differences)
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
      setFriendsCount(resolvedProfile.friendsCount);
      setStep('password');
      setPasswordInput('');
      setCheckingUser(false);

      // Prefetch real friends, user-created games, and worn asset prices in the background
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
    } catch {
      setErrorMsg('Could not reach Roblox right now. Try again.');
      setCheckingUser(false);
    }
  }, [checkingUser, usernameInput]);

  const handlePasswordSubmit = useCallback(() => {
    if (loggingIn || !passwordInput.length) return;
    setKeyboardOpen(false);
    setLoggingIn(true);

    // Spinner inside blue button for 2 seconds -> White loading screen for 3 seconds -> Home
    spinTimerRef.current = window.setTimeout(() => {
      setLoggingIn(false);
      setStep('loading');

      loadingTimerRef.current = window.setTimeout(() => {
        setStep('home');
      }, 3000);
    }, 2000);
  }, [loggingIn, passwordInput.length]);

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

  // --- STEP 3: White ROBLOX Loading Screen (3 seconds) ---
  if (step === 'loading') {
    return (
      <div className="fixed inset-0 z-[120] bg-[#F5F5F5] flex flex-col items-center justify-center select-none px-6">
        <RobloxWordmark className="h-[46px] sm:h-[62px] w-auto max-w-[82vw]" />
        <span className="absolute bottom-7 left-1/2 -translate-x-1/2 text-[14px] font-medium text-[#A3A6AD]">
          Loading...
        </span>
      </div>
    );
  }

  // --- STEP 4: Home Screen / More Screen + Profile Side Drawer ---
  if (step === 'home' && profile) {
    const moreTiles: Array<{
      id: string;
      label: string;
      badge?: number;
      onClick?: () => void;
      icon: React.ReactNode;
    }> = [
      {
        id: 'marketplace',
        label: 'Marketplace',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 10.5H23L21 22.5H7L5 10.5Z" />
            <path d="M10 10.5V8.5C10 6.3 11.8 4.5 14 4.5C16.2 4.5 18 6.3 18 8.5V10.5" />
          </svg>
        ),
      },
      {
        id: 'roblox-plus',
        label: 'Roblox Plus',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 3.5L23 8.7V19.3L14 24.5L5 19.3V8.7L14 3.5Z" />
            <path d="M11 19V10H15.5C17.2 10 18.2 11 18.2 12.6C18.2 14.2 17.2 15.2 15.5 15.2H11" />
          </svg>
        ),
      },
      {
        id: 'profile',
        label: 'Profile',
        onClick: () => setProfileDrawerOpen(true),
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="10.2" y="4.2" width="7.6" height="7.6" rx="1" transform="rotate(14 14 8)" />
            <path d="M6.8 22.5L8.7 16.5C9.1 15.3 10.2 14.5 11.5 14.5H16.5C17.8 14.5 18.9 15.3 19.3 16.5L21.2 22.5H6.8Z" />
          </svg>
        ),
      },
      {
        id: 'friends',
        label: 'Friends',
        badge: 4,
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="7" y="5.5" width="5.8" height="5.8" rx="0.8" transform="rotate(-10 9.9 8.4)" />
            <path d="M4.5 22L6 16.5C6.3 15.4 7.3 14.7 8.4 14.7H12C13.1 14.7 14.1 15.4 14.4 16.5L15.9 22H4.5Z" />
            <rect x="16.5" y="7" width="4.8" height="4.8" rx="0.8" transform="rotate(12 18.9 9.4)" />
            <path d="M16.5 15.3H20C21 15.3 21.9 15.9 22.2 16.9L23.5 22H18" />
          </svg>
        ),
      },
      {
        id: 'communities',
        label: 'Communities',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="14" cy="9" r="3" />
            <path d="M9.5 22.5L10.8 16.8C11.1 15.6 12.1 14.8 13.3 14.8H14.7C15.9 14.8 16.9 15.6 17.2 16.8L18.5 22.5H9.5Z" />
            <circle cx="7" cy="11.5" r="2.2" />
            <path d="M4 21.5L5 17.5C5.2 16.7 5.9 16.2 6.7 16.2H8" />
            <circle cx="21" cy="11.5" r="2.2" />
            <path d="M24 21.5L23 17.5C22.8 16.7 22.1 16.2 21.3 16.2H20" />
          </svg>
        ),
      },
      {
        id: 'inventory',
        label: 'Inventory',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7.5 11.5C7.5 8.5 9.8 6.5 14 6.5C18.2 6.5 20.5 8.5 20.5 11.5V21C20.5 22.1 19.6 23 18.5 23H9.5C8.4 23 7.5 22.1 7.5 21V11.5Z" />
            <path d="M11 6.5V5.5C11 4.4 12.3 3.5 14 3.5C15.7 3.5 17 4.4 17 5.5V6.5" />
            <rect x="11" y="14" width="6" height="5" rx="1" />
            <path d="M7.5 13.5H20.5" />
          </svg>
        ),
      },
      {
        id: 'messages',
        label: 'Messages',
        badge: 1,
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 6H23V18.5H17L14 22.5L11 18.5H5V6Z" />
            <path d="M10.5 10.5H17.5M10.5 14H15.5" />
          </svg>
        ),
      },
      {
        id: 'create',
        label: 'Create',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4.5" y="5.5" width="19" height="17" rx="2" />
            <path d="M10.5 11L7.5 14L10.5 17" />
            <path d="M17.5 11L20.5 14L17.5 17" />
            <path d="M15 9.8L13 18.2" />
          </svg>
        ),
      },
      {
        id: 'newsroom',
        label: 'Newsroom',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19.5 4.5L23.5 8.5L20 12L16 8L19.5 4.5Z" />
            <path d="M16 8L9 11L6 22L17 19L20 12" />
            <path d="M6 22L12.5 15.5" />
            <circle cx="13.5" cy="14.5" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        ),
      },
      {
        id: 'learn',
        label: 'Learn',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 9.5L14 5.5L23 9.5L14 13.5L5 9.5Z" />
            <path d="M9.2 11.4V14.2C9.2 16.5 11.3 18 14 18C16.7 18 18.8 16.5 18.8 14.2V11.4" />
            <path d="M7.5 23C7.5 20.4 10.4 19 14 19C17.6 19 20.5 20.4 20.5 23H7.5Z" />
          </svg>
        ),
      },
      {
        id: 'buy-gift-cards',
        label: 'Buy Gift Cards',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="8" width="20" height="14" rx="2" />
            <path d="M4 13.5H24" />
            <path d="M14 8C14 6.2 12.2 5 10.7 5C9.5 5 8.8 5.8 9.2 6.8C9.6 7.8 11.5 8 14 8Z" />
            <path d="M14 8C14 6.2 15.8 5 17.3 5C18.5 5 19.2 5.8 18.8 6.8C18.4 7.8 16.5 8 14 8Z" />
          </svg>
        ),
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: <Settings className="w-[30px] h-[30px]" strokeWidth={1.9} />,
      },
      {
        id: 'about',
        label: 'About',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="14" cy="14" r="9.5" />
            <path d="M14 13V18.5" />
            <circle cx="14" cy="9.5" r="1.15" fill="currentColor" stroke="none" />
          </svg>
        ),
      },
      {
        id: 'help-safety',
        label: 'Help & Safety',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 4L22.5 7.2V13.8C22.5 18.8 18.8 22.7 14 24.5C9.2 22.7 5.5 18.8 5.5 13.8V7.2L14 4Z" />
            <rect x="10.8" y="13.2" width="6.4" height="5.2" rx="1" />
            <path d="M12 13.2V11.5C12 10.4 12.9 9.5 14 9.5C15.1 9.5 16 10.4 16 11.5V13.2" />
          </svg>
        ),
      },
      {
        id: 'quick-sign-in',
        label: 'Quick sign-in',
        icon: (
          <svg
            viewBox="0 0 28 28"
            className="w-[30px] h-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5.5H20.5C21.6 5.5 22.5 6.4 22.5 7.5V20.5C22.5 21.6 21.6 22.5 20.5 22.5H12" />
            <path d="M5.5 14H16.5M12.5 10L16.5 14L12.5 18" />
          </svg>
        ),
      },
    ];

    const isMoreTab = homeTab === 'more';

    return (
      <div className="fixed inset-0 z-[120] bg-white text-[#202225] flex overflow-hidden select-none">
        {/* Left Navigation Rail */}
        <aside className="w-[62px] sm:w-[68px] shrink-0 bg-white border-r border-[#EAECEF] flex flex-col items-center pt-4 gap-5">
          <button
            type="button"
            onClick={() => setHomeTab('home')}
            className={`flex flex-col items-center gap-1 cursor-pointer ${
              !isMoreTab ? 'text-[#202225]' : 'text-[#393B3D] hover:text-[#202225]'
            }`}
          >
            {!isMoreTab ? (
              <svg viewBox="0 0 24 24" className="w-[24px] h-[24px]" fill="#202225" aria-hidden="true">
                <path d="M12 3.2L4.2 9.4V19.6C4.2 20.3 4.7 20.8 5.4 20.8H18.6C19.3 20.8 19.8 20.3 19.8 19.6V9.4L12 3.2Z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-[24px] h-[24px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3.4L4.4 9.5V19.5C4.4 20.1 4.9 20.6 5.5 20.6H9.6V14.6H14.4V20.6H18.5C19.1 20.6 19.6 20.1 19.6 19.5V9.5L12 3.4Z" />
              </svg>
            )}
            <span className={`text-[10.5px] ${!isMoreTab ? 'font-bold' : 'font-medium'}`}>
              Home
            </span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center gap-1 text-[#393B3D] hover:text-[#202225] cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[24px] h-[24px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="11" width="4" height="9" rx="0.8" />
              <rect x="10" y="5" width="4" height="15" rx="0.8" />
              <rect x="16" y="8.5" width="4" height="11.5" rx="0.8" />
            </svg>
            <span className="text-[10.5px] font-medium">Charts</span>
          </button>

          <button
            type="button"
            onClick={() => setProfileDrawerOpen(true)}
            className="flex flex-col items-center gap-1 text-[#393B3D] hover:text-[#202225] cursor-pointer"
          >
            <UserAvatar size={26} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
            <span className="text-[10.5px] font-medium">Avatar</span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center gap-1 text-[#393B3D] hover:text-[#202225] cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[24px] h-[24px]"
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
            onClick={() => setHomeTab('more')}
            className={`flex flex-col items-center gap-1 cursor-pointer ${
              isMoreTab ? 'text-[#202225]' : 'text-[#393B3D] hover:text-[#202225]'
            }`}
          >
            {isMoreTab ? (
              <svg viewBox="0 0 24 24" className="w-[24px] h-[24px]" aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" fill="#202225" />
                <circle cx="8.4" cy="12" r="1.2" fill="#FFFFFF" />
                <circle cx="12" cy="12" r="1.2" fill="#FFFFFF" />
                <circle cx="15.6" cy="12" r="1.2" fill="#FFFFFF" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-[24px] h-[24px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8.6" />
                <circle cx="8.6" cy="12" r="1.15" fill="currentColor" stroke="none" />
                <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
                <circle cx="15.4" cy="12" r="1.15" fill="currentColor" stroke="none" />
              </svg>
            )}
            <span className={`text-[10.5px] ${isMoreTab ? 'font-bold' : 'font-medium'}`}>
              More
            </span>
          </button>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-white">
          {/* Top Header */}
          <header className="h-[58px] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 bg-white">
            {isMoreTab ? (
              <h1 className="text-[24px] sm:text-[26px] font-extrabold text-[#202225] tracking-[-0.02em]">
                More
              </h1>
            ) : (
              <>
                <div className="flex items-center gap-2 shrink-0">
                  <RobloxWordmark className="h-[18px] sm:h-[20px] w-auto" />
                  <RobloxSelectBadge isDark={false} />
                </div>

                <div className="hidden sm:flex flex-1 max-w-[440px] mx-4 h-[38px] rounded-[10px] bg-[#EFEFF2] px-3.5 items-center gap-2.5 text-[#5D6068]">
                  <Search className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span className="text-[15px] font-medium">Search</span>
                </div>
              </>
            )}

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                aria-label="Robux"
                className="text-[#202225] cursor-pointer"
              >
                <RobuxCoinIcon className="w-[22px] h-[22px]" />
              </button>
              <button
                type="button"
                aria-label="Notifications"
                className="relative text-[#202225] cursor-pointer"
              >
                <Bell className="w-[22px] h-[22px]" strokeWidth={2} />
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#335FFF] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  4
                </span>
              </button>
            </div>
          </header>

          {/* Scrollable Body */}
          {isMoreTab ? (
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 pt-3 pb-10">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5 max-w-[960px]">
                {moreTiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={tile.onClick}
                    className="relative aspect-[1.06/1] rounded-[10px] bg-[#F7F8F9] hover:bg-[#ECEEF1] active:bg-[#E4E7EC] flex flex-col items-center justify-center gap-3 px-2 text-[#3F424A] transition-colors cursor-pointer"
                  >
                    {typeof tile.badge === 'number' && (
                      <span className="absolute top-2.5 right-2.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#335FFF] text-white text-[11px] font-bold flex items-center justify-center leading-none">
                        {tile.badge}
                      </span>
                    )}
                    {tile.icon}
                    <span className="text-[14px] sm:text-[15px] font-bold text-[#3F424A] text-center leading-tight">
                      {tile.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Switch accounts & Sign out buttons */}
              <div className="mt-7 max-w-[960px] flex flex-col items-center gap-3.5 px-2 sm:px-10">
                <button
                  type="button"
                  onClick={() => {
                    setHomeTab('home');
                    setProfileDrawerOpen(false);
                    setStep('username');
                    setUsernameInput('');
                    setPasswordInput('');
                    setErrorMsg(null);
                    setKeyboardOpen(false);
                  }}
                  className="w-full h-[46px] rounded-[8px] border border-[#5D6068]/75 bg-white hover:bg-[#F5F6F8] text-[#202225] text-[15px] font-semibold transition-colors cursor-pointer"
                >
                  Switch accounts
                </button>

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  className="w-full h-[46px] rounded-[8px] border border-[#5D6068]/75 bg-white hover:bg-[#F5F6F8] text-[#202225] text-[15px] font-semibold transition-colors cursor-pointer"
                >
                  Sign out
                </button>

                <div className="mt-1 flex items-center justify-center gap-6 text-[13.5px] font-semibold text-[#5D6068]">
                  <button type="button" className="hover:underline cursor-pointer">
                    Terms
                  </button>
                  <button type="button" className="hover:underline cursor-pointer">
                    Privacy
                  </button>
                </div>
              </div>
            </main>
          ) : (
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 pt-3 pb-10">
              {/* Clickable Logged-In User Row */}
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="flex items-center gap-3 group cursor-pointer text-left mb-5"
              >
                <UserAvatar size={36} src={profile.avatarUrl ?? ''} alt={profile.displayName} />
                <span className="text-[18px] font-extrabold text-[#202225] group-hover:underline">
                  {profile.displayName}
                </span>
              </button>

              {/* Friends Section */}
              <div className="flex items-center gap-1.5 mb-3.5">
                <h2 className="text-[19px] font-extrabold text-[#202225]">
                  Friends ({friendsCount.toLocaleString()})
                </h2>
                <ChevronRight className="w-[20px] h-[20px] text-[#202225]" strokeWidth={2.5} />
              </div>

              <div className="flex items-start gap-4 overflow-x-auto pb-4 -mx-1 px-1">
                {/* Add Friends Tile */}
                <button
                  type="button"
                  className="flex flex-col items-center gap-2 shrink-0 w-[96px] sm:w-[104px] cursor-pointer"
                >
                  <div className="w-[92px] h-[92px] sm:w-[100px] sm:h-[100px] rounded-full bg-[#EAECEF] flex items-center justify-center text-[#202225]">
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
                      <circle cx="9.6" cy="7.6" r="3.1" />
                      <path d="M5.4 18.6L6.6 14.3C6.9 13.4 7.7 12.8 8.6 12.8H11.2" />
                      <path d="M5.4 18.6H13.8" />
                      <path d="M17.2 11.4V17.4M14.2 14.4H20.2" strokeWidth="1.85" />
                    </svg>
                  </div>
                  <span className="text-[12.5px] font-bold text-[#202225] truncate w-full text-center">
                    Add Friends
                  </span>
                </button>

                {friends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    className="flex flex-col items-center gap-2 shrink-0 w-[96px] sm:w-[104px] cursor-pointer"
                  >
                    <div className="relative">
                      <div className="w-[92px] h-[92px] sm:w-[100px] sm:h-[100px] rounded-full overflow-hidden bg-[#EAECEF]">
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
                ))}
              </div>

              {/* Recommended For You */}
              <h2 className="text-[19px] font-extrabold text-[#202225] mt-5 mb-3.5">
                Recommended For You
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
          )}
        </div>

        {/* Profile Slide-Over Drawer */}
        {profileDrawerOpen && (
          <div className="fixed inset-0 z-[135] flex justify-end">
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

                {/* Stat Pills */}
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

                {/* Edit Buttons Row */}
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

                {/* Currently Wearing (real items from Roblox profile) */}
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

                {/* Games (only rendered if user has actually created games on Roblox!) */}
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
            className="fixed inset-0 z-[145] flex items-center justify-center bg-black/42 px-4"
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
                  onClick={() => {
                    setLogoutModalOpen(false);
                    setProfileDrawerOpen(false);
                    setHomeTab('home');
                    setStep('username');
                    setUsernameInput('');
                    setPasswordInput('');
                    setErrorMsg(null);
                    setKeyboardOpen(false);
                    setProfile(null);
                    setFriends([]);
                    setFriendsCount(0);
                    setUserGames([]);
                    setAssetPrices({});
                  }}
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

  // --- STEPS 1 & 2: Dark Sign In Flow (Username / Password) ---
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
              onExit();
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

      {/* Main Form Container */}
      <main
        className={`flex-1 flex flex-col items-center px-5 pt-4 transition-all ${
          keyboardOpen ? 'pb-[230px]' : 'pb-12'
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

            {/* OR Divider */}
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
            {/* Validated User Avatar + Name */}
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

      {/* Custom See-Through Keyboard */}
      <SeeThroughKeyboard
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
