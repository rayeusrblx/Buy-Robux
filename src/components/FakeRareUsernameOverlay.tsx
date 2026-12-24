import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Delete,
  Eye,
  EyeOff,
  KeyRound,
  Mic,
  QrCode,
  Search,
  Smile,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import {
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

// --- Exact Roblox Homepage & Menu Drawer Icons ---
function RobloxHomeFilledIcon({ className = 'w-[22px] h-[22px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.1 3.45a1.5 1.5 0 0 1 1.8 0l7.2 5.4c.57.43.9 1.1.9 1.8V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8.35c0-.7.33-1.37.9-1.8l7.2-5.4ZM9.75 15.25a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21h-4.5v-5.75Z"
      />
    </svg>
  );
}

function RobloxBuildIcon({ className = 'w-[23px] h-[23px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="12" rx="9.1" ry="4.15" transform="rotate(45 12 12)" />
      <ellipse cx="12" cy="12" rx="9.1" ry="4.15" transform="rotate(-45 12 12)" />
    </svg>
  );
}

function RobloxChatBubbleIcon({ className = 'w-[23px] h-[23px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5.2 4.8h13.6a1.7 1.7 0 0 1 1.7 1.7v8.6a1.7 1.7 0 0 1-1.7 1.7h-4.4L12 19.8l-2.4-3H5.2a1.7 1.7 0 0 1-1.7-1.7V6.5a1.7 1.7 0 0 1 1.7-1.7Z" />
      <path d="M8.5 9.6h7" />
      <path d="M9.7 12.6h4.6" />
    </svg>
  );
}

function RobloxStudioIcon({ className = 'w-[20px] h-[20px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <g transform="rotate(14 12 12)">
        <path d="M3.5 3.5H19.5V8.6H8.6V10.6L3.5 9.3V3.5Z" />
        <path d="M20.5 20.5H4.5V15.4H15.4V13.4L20.5 14.7V20.5Z" />
      </g>
    </svg>
  );
}

function RobloxRobuxOutlineIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.4L20.3 7.2V16.8L12 21.6L3.7 16.8V7.2L12 2.4Z"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.9L17.3 8.95V15.05L12 18.1L6.7 15.05V8.95L12 5.9Z"
        fill="currentColor"
        stroke="none"
      />
      <rect x="9.85" y="9.85" width="4.3" height="4.3" rx="0.5" fill="#ffffff" stroke="none" />
    </svg>
  );
}

function RobloxBellOutlineIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 10.2a6 6 0 0 0-12 0c0 5-2 6.8-2 6.8h16s-2-1.8-2-6.8Z" />
      <path d="M9.6 17a2.4 2.4 0 0 0 4.8 0" />
    </svg>
  );
}

function RobloxAddFriendsIcon({ className = 'w-[38px] h-[38px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="7.8"
        y="3.8"
        width="5.9"
        height="5.9"
        rx="1.2"
        transform="rotate(14 10.75 6.75)"
      />
      <path d="M4.2 17.5l1.35-4.8c.26-.92 1.1-1.55 2.05-1.55h4.3c.96 0 1.8.63 2.05 1.55l.6 2.15" />
      <path d="M4.2 17.5h8.7" />
      <circle cx="17.2" cy="15.8" r="3.6" fill="#ECEEF1" stroke="none" />
      <path d="M17.2 13v5.6M14.4 15.8H20" strokeWidth="1.8" />
    </svg>
  );
}

function RobloxShareQrIcon({ className = 'w-[34px] h-[34px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="6.2" height="6.2" rx="1.2" />
      <rect x="13.8" y="4" width="6.2" height="6.2" rx="1.2" />
      <rect x="4" y="13.8" width="6.2" height="6.2" rx="1.2" />
      <path d="M14 14.3h1.6v1.6H14zM18 14.3h1.6v1.6H18zM16 16.3h1.6v1.6H16zM14 18.3h1.6v1.6H14zM18 18.3h1.6v1.6H18z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RobloxFriendsMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="5.3"
        y="4.8"
        width="5.2"
        height="5.2"
        rx="1.1"
        transform="rotate(-14 7.9 7.4)"
      />
      <path d="M3.2 19.2l.8-4.2c.25-1.3 1.4-2.2 2.7-2.2h2.4c1.3 0 2.45.9 2.7 2.2l.8 4.2H3.2Z" />
      <circle cx="16.4" cy="7.6" r="2.7" />
      <path d="M14.3 13h2.8c1.3 0 2.45.9 2.7 2.2l.8 4h-5.3" />
    </svg>
  );
}

function RobloxCommunitiesMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="9.5"
        y="6.2"
        width="5"
        height="5"
        rx="1"
        transform="rotate(-14 12 8.7)"
      />
      <path d="M7.5 20.2l.65-3.9c.2-1.2 1.25-2.1 2.5-2.1h2.7c1.25 0 2.3.9 2.5 2.1l.65 3.9h-9Z" />
      <circle cx="5.6" cy="7.3" r="2.1" />
      <path d="M5.4 16.8H3.1l.45-2.9c.18-1.1 1.1-1.9 2.2-1.9h.9" />
      <circle cx="18.4" cy="7.3" r="2.1" />
      <path d="M18.6 16.8h2.3l-.45-2.9c-.18-1.1-1.1-1.9-2.2-1.9h-.9" />
    </svg>
  );
}

function RobloxInventoryMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.4 6.2V4.8A1.8 1.8 0 0 1 11.2 3h1.6a1.8 1.8 0 0 1 1.8 1.8v1.4" />
      <path d="M5.6 11.2a5.8 5.8 0 0 1 5.8-5.2h1.2a5.8 5.8 0 0 1 5.8 5.2v6.6a2.4 2.4 0 0 1-2.4 2.4H8a2.4 2.4 0 0 1-2.4-2.4v-6.6Z" />
      <rect
        x="10.4"
        y="9.1"
        width="3.2"
        height="3.2"
        rx="0.5"
        transform="rotate(14 12 10.7)"
      />
      <path d="M5.6 14.5h12.8" />
      <path d="M9.5 14.5v2.3" />
    </svg>
  );
}

function RobloxTradesMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10.5 6.4h8.2M16.2 3.9l2.5 2.5-2.5 2.5" />
      <path d="M13.5 10.6H5.3M7.8 8.1l-2.5 2.5 2.5 2.5" />
      <path d="M4.2 15.2h6.3c1.1 0 2 .6 2.3 1.5l1.1.3 4.3-1.4c.8-.26 1.65.16 1.9.95.24.75-.16 1.56-.92 1.84L13.7 20.5a3 3 0 0 1-1.95-.08l-2-.72H4.2v-4.5Z" />
      <path d="M10.5 17.5h2.9" />
    </svg>
  );
}

function RobloxPlusMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.8 18.8L4.2 17.3V7.5L12 3l7.8 4.5v9L12 21l-2.8-1.6V9.2h3.6a2.3 2.3 0 0 1 0 4.6h-1.1" />
    </svg>
  );
}

function RobloxGearMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function RobloxHelpMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.6" />
      <path d="M9.6 9.5a2.5 2.5 0 0 1 4.9.7c0 1.65-2.5 2-2.5 3.6" />
      <circle cx="12" cy="16.9" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RobloxLearnMenuIcon({ className = 'w-[21px] h-[21px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7.5 4.2l4.5 5.4 4.5-5.4" />
      <path d="M7.5 4.2H16.5" />
      <circle cx="12" cy="15.2" r="5" />
    </svg>
  );
}

// --- Soft Creamy ASMR Honey Keyboard & Smooth PC Mouse Click Sounds (Web Audio API) ---
let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;
let softNoiseBufferCache: AudioBuffer | null = null;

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
  const length = Math.floor(ctx.sampleRate * 0.1);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

function getSoftPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (softNoiseBufferCache && softNoiseBufferCache.sampleRate === ctx.sampleRate) {
    return softNoiseBufferCache;
  }
  const length = Math.floor(ctx.sampleRate * 0.1);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.9));
  }
  softNoiseBufferCache = buffer;
  return buffer;
}

type HoneyKeyVariant = 'alpha' | 'space' | 'enter' | 'backspace';

function playSoftHoneyKeySound(variant: HoneyKeyVariant = 'alpha'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pinkBuf = getSoftPinkNoiseBuffer(ctx);
  const jitter = Math.random();

  // Gentle studio condenser glue compression (close-mic ASMR warmth)
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-16, now);
  comp.knee.setValueAtTime(16, now);
  comp.ratio.setValueAtTime(3.2, now);
  comp.attack.setValueAtTime(0.002, now);
  comp.release.setValueAtTime(0.07, now);

  // Subtle creamy presence shelf (~1.35kHz marble pop) without harsh sizzle
  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.setValueAtTime(variant === 'space' ? 880 : 1380 + jitter * 180, now);
  presence.Q.setValueAtTime(1.1, now);
  presence.gain.setValueAtTime(3.8, now);

  // Clean warm rolloff matching close-mic gasket-mount Womier S-K80 (creamy + subtly clicky)
  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.setValueAtTime(
    variant === 'space' ? 2350 : variant === 'enter' ? 2850 : 3450 + jitter * 420,
    now
  );
  masterFilter.Q.setValueAtTime(0.65, now);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.76, now);

  presence.connect(masterFilter);
  masterFilter.connect(comp);
  comp.connect(masterGain);
  masterGain.connect(ctx.destination);

  // 1. Warm foam-dampened linear switch bottom-out thock
  const startFreq =
    variant === 'space'
      ? 215 + jitter * 22
      : variant === 'enter'
        ? 265 + jitter * 26
        : variant === 'backspace'
          ? 288 + jitter * 28
          : 365 + jitter * 58;
  const endFreq =
    variant === 'space' ? 72 : variant === 'enter' ? 88 : variant === 'backspace' ? 96 : 112 + jitter * 18;
  const bodyDur = variant === 'space' ? 0.068 : 0.048;

  const bodyOsc = ctx.createOscillator();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(startFreq, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(endFreq, now + bodyDur);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.001, now);
  bodyGain.gain.linearRampToValueAtTime(variant === 'space' ? 0.66 : 0.56, now + 0.0022);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + bodyDur + 0.012);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(presence);
  bodyOsc.start(now);
  bodyOsc.stop(now + bodyDur + 0.016);

  // 2. Signature hollow PBT "marble / raindrop" pop resonance
  const marbleStart =
    variant === 'space'
      ? 560 + jitter * 55
      : variant === 'enter'
        ? 760 + jitter * 70
        : variant === 'backspace'
          ? 840 + jitter * 75
          : 980 + jitter * 190;
  const marbleEnd = marbleStart * 0.56;

  const marbleOsc = ctx.createOscillator();
  marbleOsc.type = 'sine';
  marbleOsc.frequency.setValueAtTime(marbleStart, now);
  marbleOsc.frequency.exponentialRampToValueAtTime(marbleEnd, now + 0.024);

  const marbleGain = ctx.createGain();
  marbleGain.gain.setValueAtTime(0.001, now);
  marbleGain.gain.linearRampToValueAtTime(variant === 'space' ? 0.28 : 0.24, now + 0.0018);
  marbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

  marbleOsc.connect(marbleGain);
  marbleGain.connect(presence);
  marbleOsc.start(now);
  marbleOsc.stop(now + 0.032);

  // 3. Creamy-clicky close-mic keycap transient (articulated, never scratchy)
  const tapSrc = ctx.createBufferSource();
  tapSrc.buffer = pinkBuf;

  const tapFilter = ctx.createBiquadFilter();
  tapFilter.type = 'bandpass';
  tapFilter.frequency.setValueAtTime(
    variant === 'space' ? 1150 + jitter * 180 : 1950 + jitter * 520,
    now
  );
  tapFilter.Q.setValueAtTime(1.85, now);

  const tapGain = ctx.createGain();
  tapGain.gain.setValueAtTime(0.001, now);
  tapGain.gain.linearRampToValueAtTime(variant === 'space' ? 0.52 : 0.48, now + 0.0015);
  tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.019);

  tapSrc.connect(tapFilter);
  tapFilter.connect(tapGain);
  tapGain.connect(presence);
  tapSrc.start(now);
  tapSrc.stop(now + 0.024);

  // 4. Close-mic ASMR creamy keycap upstroke "thup-tick"
  const upTime = now + (variant === 'space' ? 0.056 : 0.044);
  const upOsc = ctx.createOscillator();
  upOsc.type = 'sine';
  upOsc.frequency.setValueAtTime(marbleStart * 1.12, upTime);
  upOsc.frequency.exponentialRampToValueAtTime(marbleEnd * 1.18, upTime + 0.02);

  const upGain = ctx.createGain();
  upGain.gain.setValueAtTime(0.001, upTime);
  upGain.gain.linearRampToValueAtTime(variant === 'space' ? 0.16 : 0.14, upTime + 0.0016);
  upGain.gain.exponentialRampToValueAtTime(0.001, upTime + 0.024);

  upOsc.connect(upGain);
  upGain.connect(presence);
  upOsc.start(upTime);
  upOsc.stop(upTime + 0.028);

  const upNoise = ctx.createBufferSource();
  upNoise.buffer = pinkBuf;
  const upFilter = ctx.createBiquadFilter();
  upFilter.type = 'bandpass';
  upFilter.frequency.setValueAtTime(variant === 'space' ? 1420 : 2350 + jitter * 320, upTime);
  upFilter.Q.setValueAtTime(2.0, upTime);

  const upNoiseGain = ctx.createGain();
  upNoiseGain.gain.setValueAtTime(0.001, upTime);
  upNoiseGain.gain.linearRampToValueAtTime(0.18, upTime + 0.0014);
  upNoiseGain.gain.exponentialRampToValueAtTime(0.001, upTime + 0.013);

  upNoise.connect(upFilter);
  upFilter.connect(upNoiseGain);
  upNoiseGain.connect(presence);
  upNoise.start(upTime);
  upNoise.stop(upTime + 0.018);
}

function playMouseClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const noiseBuf = getNoiseBuffer(ctx);
  const jitter = Math.random();

  // Crisp, smooth PC optical mouse microswitch click
  const clickOut = ctx.createGain();
  clickOut.gain.setValueAtTime(0.52, now);
  clickOut.connect(ctx.destination);

  // Down press crisp tick
  const tickSrc = ctx.createBufferSource();
  tickSrc.buffer = noiseBuf;
  const tickFilter = ctx.createBiquadFilter();
  tickFilter.type = 'bandpass';
  tickFilter.frequency.setValueAtTime(3000 + jitter * 450, now);
  tickFilter.Q.setValueAtTime(2.4, now);

  const tickGain = ctx.createGain();
  tickGain.gain.setValueAtTime(0.85, now);
  tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.011);

  tickSrc.connect(tickFilter);
  tickFilter.connect(tickGain);
  tickGain.connect(clickOut);
  tickSrc.start(now);
  tickSrc.stop(now + 0.015);

  // Smooth damped plastic microswitch body
  const bodyOsc = ctx.createOscillator();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(1450 + jitter * 180, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(420, now + 0.009);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.32, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.011);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(clickOut);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.014);

  // Subtle smooth microswitch release ~48ms later
  const relTime = now + 0.048;
  const relSrc = ctx.createBufferSource();
  relSrc.buffer = noiseBuf;
  const relFilter = ctx.createBiquadFilter();
  relFilter.type = 'bandpass';
  relFilter.frequency.setValueAtTime(2350 + jitter * 260, relTime);
  relFilter.Q.setValueAtTime(2.2, relTime);

  const relGain = ctx.createGain();
  relGain.gain.setValueAtTime(0.24, relTime);
  relGain.gain.exponentialRampToValueAtTime(0.001, relTime + 0.008);

  relSrc.connect(relFilter);
  relFilter.connect(relGain);
  relGain.connect(clickOut);
  relSrc.start(relTime);
  relSrc.stop(relTime + 0.012);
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

  // Global sound routing: soft honey ASMR keyboard for typing keys, smooth PC mouse click for everything else
  useEffect(() => {
    if (!open) return;

    const handleGlobalPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const keyEl = target.closest('[data-crunchy-key="true"]') as HTMLElement | null;
      if (keyEl) {
        const label = (keyEl.getAttribute('aria-label') || '').toLowerCase();
        if (label === 'space') {
          playSoftHoneyKeySound('space');
        } else if (label === 'backspace') {
          playSoftHoneyKeySound('backspace');
        } else if (label === 'confirm') {
          playSoftHoneyKeySound('enter');
        } else {
          playSoftHoneyKeySound('alpha');
        }
        return;
      }

      const clickable = target.closest(
        'button, a, [role="button"], input, textarea, select, [data-clickable="true"]'
      );
      if (clickable) {
        playMouseClickSound();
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
        playSoftHoneyKeySound('backspace');
        if (step === 'username') {
          setUsernameInput((prev) => prev.slice(0, -1));
          setErrorMsg(null);
        } else {
          setPasswordInput((prev) => prev.slice(0, -1));
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        playSoftHoneyKeySound('enter');
        if (step === 'username') {
          void handleContinueUsername();
        } else {
          handlePasswordSubmit();
        }
      } else if (e.key.length === 1) {
        e.preventDefault();
        playSoftHoneyKeySound(e.key === ' ' ? 'space' : 'alpha');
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
        icon: <RobloxFriendsMenuIcon />,
      },
      {
        id: 'communities',
        label: 'Communities',
        icon: <RobloxCommunitiesMenuIcon />,
      },
      {
        id: 'inventory',
        label: 'Inventory',
        icon: <RobloxInventoryMenuIcon />,
      },
      {
        id: 'trades',
        label: 'Trades',
        icon: <RobloxTradesMenuIcon />,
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
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3.5" y="5.5" width="17" height="13" rx="1.8" />
            <path d="M4.2 7.2L12 12.8L19.8 7.2" />
          </svg>
        ),
      },
      {
        id: 'roblox-plus',
        label: 'Roblox Plus',
        icon: <RobloxPlusMenuIcon />,
      },
      {
        id: 'settings',
        label: 'Settings',
        badge: '1',
        icon: <RobloxGearMenuIcon />,
      },
      {
        id: 'help-safety',
        label: 'Help & Safety',
        icon: <RobloxHelpMenuIcon />,
      },
      {
        id: 'learn',
        label: 'Learn',
        icon: <RobloxLearnMenuIcon />,
      },
      {
        id: 'create',
        label: 'Create',
        icon: <RobloxStudioIcon className="w-[20px] h-[20px] text-[#202225]" />,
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
              <svg
                viewBox="0 0 24 24"
                className="w-[22px] h-[22px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4.5 7h15" />
                <path d="M4.5 12h15" />
                <path d="M4.5 17h15" />
              </svg>
              <span className="absolute top-[6px] right-[5px] w-[7px] h-[7px] rounded-[1.5px] bg-[#335FFF] ring-[1.5px] ring-white" />
            </button>

            <button
              type="button"
              onClick={() => setHomeSubTab('for-you')}
              className="flex flex-col items-center gap-1 text-[#202225] cursor-pointer"
            >
              <RobloxHomeFilledIcon className="w-[23px] h-[23px]" />
              <span className="text-[10.5px] font-bold">Home</span>
            </button>

            <button
              type="button"
              className="flex flex-col items-center gap-1 text-[#4B4E54] hover:text-[#202225] cursor-pointer"
            >
              <RobloxBuildIcon className="w-[23px] h-[23px]" />
              <span className="text-[10.5px] font-medium">Build</span>
            </button>

            <button
              type="button"
              className="flex flex-col items-center gap-1 text-[#4B4E54] hover:text-[#202225] cursor-pointer"
            >
              <RobloxChatBubbleIcon className="w-[23px] h-[23px]" />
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
            <RobloxStudioIcon className="w-[20px] h-[20px]" />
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
                <RobloxRobuxOutlineIcon className="w-[22px] h-[22px]" />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative text-[#202225] hover:opacity-70 cursor-pointer shrink-0"
              >
                <RobloxBellOutlineIcon className="w-[22px] h-[22px]" />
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
                  <RobloxAddFriendsIcon className="w-[38px] h-[38px]" />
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
                  <RobloxShareQrIcon className="w-[34px] h-[34px]" />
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
                  <RobloxRobuxOutlineIcon className="w-[20px] h-[20px] text-[#202225]" />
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
